
const transporter = {
    sendMail: async (mailOptions) => {
        const response = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
                "accept": "application/json",
                "api-key": process.env.BREVO_API_KEY,
                "content-type": "application/json"
            },
            body: JSON.stringify({
                sender: {
                    name: "TaskFlow",
                    email: process.env.BREVO_FROM_EMAIL
                },
                to: [
                    {
                        email: mailOptions.to
                    }
                ],
                subject: mailOptions.subject,
                htmlContent: mailOptions.html
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Brevo email delivery failed."
            );
        }

        return result;
    }
};

module.exports = transporter;
