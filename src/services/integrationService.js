const { Resend } = require("resend")

const resend = new Resend(process.env.RESEND_API_KEY)

class IntegrationService {
    async sendUploadNotification(email, title) {
        const result = await resend.emails.send({
            from: "DropLive <onboarding@resend.dev>",
            to: email,
            subject: "New file uploaded to DropLive",
            html: `
                <h2>New file uploaded!</h2>
                <p>A new file has been uploaded to DropLive.</p>
                <p><strong>File:</strong> ${title}</p>
            `
        })

        if (result.error) {
            throw new Error(result.error.message)
        }

        return result
    }
}

module.exports = new IntegrationService()