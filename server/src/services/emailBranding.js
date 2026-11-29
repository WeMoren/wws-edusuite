export const escapeHtml = (value = "") =>
    String(value).replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };

        return entities[character];
    });

const getEmailLogoUrl = () => {
    const frontendUrl = process.env.FRONTEND_URL?.trim();

    if (!frontendUrl) {
        return null;
    }

    try {
        const parsedUrl = new URL(frontendUrl);

        if (
            parsedUrl.protocol !== "https:" ||
            parsedUrl.username ||
            parsedUrl.password ||
            parsedUrl.hostname === "localhost" ||
            parsedUrl.hostname === "127.0.0.1"
        ) {
            return null;
        }

        return `${parsedUrl.origin}/images/wws-edusuite-email-logo.png`;
    } catch {
        return null;
    }
};

export const emailLayout = (title, content) => {
    const logoUrl = getEmailLogoUrl();

    const branding = logoUrl
        ? `
            <div style="margin:0 0 28px;text-align:center;">
                <img
                    src="${escapeHtml(logoUrl)}"
                    alt="WWS-EduSuite - WeMoren Web Services"
                    width="180"
                    style="display:block;width:180px;max-width:100%;height:auto;margin:0 auto;border:0;"
                />
            </div>
        `
        : `
            <h1 style="margin:0 0 24px;text-align:center;color:#1d4ed8;">
                WWS-EduSuite
            </h1>
        `;

    return `
        <!DOCTYPE html>
        <html lang="en">
            <head>
                <meta charset="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <title>${escapeHtml(title)}</title>
            </head>
            <body style="margin:0;padding:24px;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
                <main style="max-width:560px;margin:0 auto;padding:32px;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;">
                    ${branding}
                    ${content}
                    <hr style="margin:28px 0;border:none;border-top:1px solid #e5e7eb;" />
                    <p style="margin:0;font-size:12px;color:#6b7280;">
                        WWS-EduSuite is a product of WeMoren Web Services. This is an automated message.
                        Please do not reply directly to this email.
                    </p>
                </main>
            </body>
        </html>
    `;
};
