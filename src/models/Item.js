const mongoose = require("mongoose")

const itemSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            trim: true
        },
        fileUrl: {
            type: String,
            required: true
        },
        publicId: {
            type: String,
            required: true
        },
        extraData: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        },
        resourceType: {
            type: String,
            required: true
        },
        likes: {
            type: [String],
            default: []
        }
    },
    {
        timestamps: true
    }
)

const Item = mongoose.model("Item", itemSchema)

module.exports = Item
