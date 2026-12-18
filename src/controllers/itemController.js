const Item = require("../models/Item")
const cloudinary = require("../config/cloudinary")
const { getIO } = require("../config/socket")
const integrationService = require("../services/integrationService")

class ItemController {

    async createItem(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({
                    message: "Please upload an image or PDF file"
                })
            }

            const { title, description } = req.body

            if (!title) {
                return res.status(400).json({
                    message: "Title is required"
                })
            }

            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: "droplive",
                        resource_type: "auto"
                    },
                    (error, result) => {
                        if (error) {
                            reject(error)
                        } else {
                            resolve(result)
                        }
                    }
                )

                stream.end(req.file.buffer)
            })

            const newItem = await Item.create({
                title,
                description,
                fileUrl: result.secure_url,
                publicId: result.public_id,
                resourceType: result.resource_type
            })
            try {
                await integrationService.sendUploadNotification(
                    process.env.RESEND_TO_EMAIL,
                    title
                )
                console.log("Email notification sent successfully")
            } catch (emailError) {
                console.error("Email notification failed:", emailError.message)
            }
            getIO().emit("item_created", newItem)
            return res.status(201).json({
                message: "Item created successfully",
                item: newItem
            })

        } catch (error) {
            return res.status(500).json({
                message: error.message
            })
        }
    }

    async getItems(req, res) {
        try {
            const items = await Item.find().sort({ createdAt: -1 })

            return res.status(200).json({
                message: "Items fetched successfully",
                count: items.length,
                items
            })

        } catch (error) {
            return res.status(500).json({
                message: error.message
            })
        }
    }
    async toggleLike(req, res) {
        try {
            const { id } = req.params
            const { userId } = req.body

            if (!userId) {
                return res.status(400).json({
                    message: "User ID is required"
                })
            }

            const item = await Item.findById(id)

            if (!item) {
                return res.status(404).json({
                    message: "Item not found"
                })
            }

            if (item.likes.includes(userId)) {
                item.likes = item.likes.filter(
                    like => like !== userId
                )
            } else {
                item.likes.push(userId)
            }

            await item.save()

            getIO().emit("item_liked", {
                itemId: item._id,
                likes: item.likes,
                likesCount: item.likes.length
            })

            return res.status(200).json({
                message: "Like updated successfully",
                likes: item.likes,
                likesCount: item.likes.length
            })

        } catch (error) {
            return res.status(500).json({
                message: error.message
            })
        }
    }
    async deleteItem(req, res) {
        try {
            const id = req.params.id
            const item = await Item.findById(id)

            if (!item) {
                return res.status(404).json({
                    message: "Item not found"
                })
            }
            await cloudinary.uploader.destroy(item.publicId, {
                resource_type: item.resourceType
            })
            await Item.findByIdAndDelete(id)
            getIO().emit("item_deleted", id)
            return res.status(200).json({
                message: "Item deleted successfully"
            })
        } catch (error) {
            return res.status(500).json({
                message: error.message
            })
        }
    }

    async updateItem(req, res) {
        let newFile = null

        try {
            const id = req.params.id

            // Check ID
            if (!require("mongoose").Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: "Invalid item ID"
                })
            }

            // Find item
            const item = await Item.findById(id)

            if (!item) {
                return res.status(404).json({
                    message: "Item not found"
                })
            }

            const { title, description } = req.body

            // Check if there is anything to update
            if (title === undefined && description === undefined && !req.file) {
                return res.status(400).json({
                    message: "No update data provided"
                })
            }

            // Validate title
            if (title !== undefined) {
                if (typeof title !== "string" || !title.trim()) {
                    return res.status(400).json({
                        message: "Title cannot be empty"
                    })
                }

                item.title = title.trim()
            }

            // Update description
            if (description !== undefined) {
                if (typeof description !== "string") {
                    return res.status(400).json({
                        message: "Description must be a string"
                    })
                }

                item.description = description
            }

            // Upload new file if provided
            if (req.file) {
                const result = await new Promise((resolve, reject) => {
                    const stream = cloudinary.uploader.upload_stream(
                        {
                            folder: "droplive",
                            resource_type: "auto"
                        },
                        (error, result) => {
                            if (error) {
                                reject(error)
                            } else {
                                resolve(result)
                            }
                        }
                    )

                    stream.end(req.file.buffer)
                })

                newFile = {
                    publicId: result.public_id,
                    resourceType: result.resource_type
                }

                const oldPublicId = item.publicId
                const oldResourceType = item.resourceType

                item.fileUrl = result.secure_url
                item.publicId = result.public_id
                item.resourceType = result.resource_type

                // Save new data before deleting old file
                try {
                    await item.save()
                } catch (error) {
                    // Remove newly uploaded file if database save fails
                    try {
                        await cloudinary.uploader.destroy(
                            newFile.publicId,
                            {
                                resource_type: newFile.resourceType
                            }
                        )
                    } catch (cleanupError) {
                        console.error("New file cleanup failed:", cleanupError.message)
                    }

                    throw error
                }

                // Delete old file after successful database update
                try {
                    const deleteResult = await cloudinary.uploader.destroy(
                        oldPublicId,
                        {
                            resource_type: oldResourceType
                        }
                    )

                    if (deleteResult.result !== "ok" &&
                        deleteResult.result !== "not found") {
                        console.error("Old file deletion was not confirmed")
                    }

                } catch (deleteError) {
                    console.error("Old file deletion failed:", deleteError.message)
                }

            } else {
                await item.save()
            }
            getIO().emit("item_updated", item)
            return res.status(200).json({
                message: "Item updated successfully",
                item
            })

        } catch (error) {
            console.error("Update Item Error:", error.message)

            return res.status(500).json({
                message: "Failed to update item",
                error: error.message
            })
        }
    }

}

module.exports = new ItemController()