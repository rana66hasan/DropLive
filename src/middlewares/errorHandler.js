const Sentry = require("@sentry/node")

const errorHandler = (err, req, res, next) => {
    console.error(err.message)

    // Multer errors
    if (err.name === "MulterError") {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                message: "File size must not exceed 5MB"
            })
        }

        return res.status(400).json({
            message: err.message
        })
    }

    // Invalid file type
    if (err.message === "Only JPEG, PNG, WEBP images and PDF files are allowed") {
        return res.status(400).json({
            message: err.message
        })
    }
    Sentry.captureException(err)
    return res.status(500).json({
        message: "Internal Server Error"
    })
}

module.exports = errorHandler