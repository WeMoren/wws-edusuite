import { Resend } from "resend";
import { emailLayout, escapeHtml } from "./emailBranding.js";


export const sendStaffInvitationEmail = async ({
    to,
    staffName,
    inviterName,
    invitationUrl,
    expiresAt,
}) => {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;

    if (!apiKey || !from) {
        throw new Error(
            "Staff invitation email is not configured. Check RESEND_API_KEY and RESEND_FROM_EMAIL."
        );
    }

    if (!to || !invitationUrl || !expiresAt) {
        throw new Error(
            "Recipient email, invitation URL, and expiry date are required."
        );
    }

        const expiryDate = new Date(expiresAt);

    if (Number.isNaN(expiryDate.getTime())) {
        throw new Error("A valid invitation expiry date is required.");
    }

    let parsedInvitationUrl;

    try {
        parsedInvitationUrl = new URL(invitationUrl);
    } catch {
        throw new Error("A valid invitation URL is required.");
    }

    if (
        !["http:", "https:"].includes(parsedInvitationUrl.protocol) ||
        parsedInvitationUrl.username ||
        parsedInvitationUrl.password
    ) {
        throw new Error("A valid invitation URL is required.");
    }

    const recipientName = escapeHtml(staffName || "there");
    const senderName = escapeHtml(
        inviterName || "Your school administrator"
    );

    const expiryText = expiryDate.toLocaleString("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Africa/Lagos",
    });

    const safeInvitationUrl = escapeHtml(parsedInvitationUrl.href);

    const resend = new Resend(apiKey);

    const { data, error } = await resend.emails.send({
        from,
        to,
        subject: "Your WWS-EduSuite staff account invitation",
        text: [
            `Hello ${staffName || "there"},`,
            "",
            `${inviterName || "Your school administrator"} has invited you to set up your WWS-EduSuite staff account.`,
            "",
            `Accept your invitation using this link: ${invitationUrl}`,
            "",
            `This invitation expires on ${expiryText} (Nigeria time).`,
            "",
            "If you were not expecting this invitation, you can ignore this email.",
            "",
            "WWS-EduSuite",
        ].join("\n"),
               html: emailLayout(
             "Staff Account Invitation",
            `
                <h2 style="margin:0 0 16px;font-size:20px;">
                    Staff account invitation
                </h2>

                <p>Hello ${recipientName},</p>

                <p>
                    ${senderName} has invited you to set up your staff
                    account on WWS-EduSuite.
                </p>

                <p style="margin:28px 0;text-align:center;">
                    <a
                        href="${safeInvitationUrl}"
                        style="display:inline-block;padding:13px 22px;background-color:#2563eb;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:bold;"
                    >
                        Accept Invitation
                    </a>
                </p>

                <p>
                    If the button does not work, copy and paste this link
                    into your browser:
                </p>

                <p style="overflow-wrap:anywhere;">
                    <a href="${safeInvitationUrl}" style="color:#2563eb;">
                        ${safeInvitationUrl}
                    </a>
                </p>

                <p>
                    This invitation expires on
                    <strong>${escapeHtml(expiryText)}</strong> (Nigeria time).
                </p>

                <p>
                    If you were not expecting this invitation, you can
                    ignore this email.
                </p>
            `
        ),
    });

    if (error) {
        throw new Error(`Resend could not send the invitation email: ${error.message}`);
    }

    if (!data?.id) {
        throw new Error("Resend did not confirm that the invitation email was accepted.");
    }

    return {
        messageId: data.id,
    };
};



export const sendPasswordResetEmail = async ({
    to,
    recipientName,
    resetUrl,
    expiresInMinutes,
}) => {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;

    if (!apiKey || !from) {
        throw new Error(
            "Password-reset email is not configured."
        );
    }

    if (
        typeof to !== "string" ||
        !to.trim() ||
        typeof resetUrl !== "string" ||
        !Number.isInteger(expiresInMinutes) ||
        expiresInMinutes < 1
    ) {
        throw new Error("Valid password-reset email details are required.");
    }

    const parsedResetUrl = new URL(resetUrl);

    if (
        !["http:", "https:"].includes(parsedResetUrl.protocol) ||
        parsedResetUrl.username ||
        parsedResetUrl.password
    ) {
        throw new Error("A valid password-reset URL is required.");
    }

    const safeRecipientName = escapeHtml(recipientName || "there");
    const safeResetUrl = escapeHtml(parsedResetUrl.href);

    const resend = new Resend(apiKey);

    const { data, error } = await resend.emails.send({
        from,
        to: to.trim(),
        subject: "Reset your WWS-EduSuite password",
        text: [
            `Hello ${recipientName || "there"},`,
            "",
            "We received a request to reset your WWS-EduSuite password.",
            "",
            `Use this link to choose a new password: ${parsedResetUrl.href}`,
            "",
            `This link expires in ${expiresInMinutes} minutes and can only be used once.`,
            "",
            "If you did not request a password reset, you can ignore this email.",
            "",
            "WWS-EduSuite",
        ].join("\n"),
                html: emailLayout(
            "Reset your password",
            `
                <h2>Reset your password</h2>

                <p>Hello ${safeRecipientName},</p>

                <p>
                    We received a request to reset your WWS-EduSuite password.
                </p>

                <p style="margin:28px 0;text-align:center;">
                    <a
                        href="${safeResetUrl}"
                        style="display:inline-block;padding:13px 22px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:bold;"
                    >
                        Reset Password
                    </a>
                </p>

                <p>
                    If the button does not work, copy this link into your browser:
                </p>

                <p style="overflow-wrap:anywhere;">
                    <a href="${safeResetUrl}" style="color:#2563eb;">
                        ${safeResetUrl}
                    </a>
                </p>

                <p>
                    This link expires in
                    <strong>${expiresInMinutes} minutes</strong>
                    and can only be used once.
                </p>

                <p>
                    If you did not request a password reset, you can ignore
                    this email.
                </p>
            `
        ),
    });

    if (error) {
        throw new Error(
            `Resend could not send the password-reset email: ${error.message}`
        );
    }

    if (!data?.id) {
        throw new Error(
            "Resend did not confirm acceptance of the password-reset email."
        );
    }

    return { messageId: data.id };
};



export const sendSubscriptionExtensionEmail = async ({
    to,
    recipientName,
    schoolName,
    extensionType,
    addedDays,
    previousDeadline,
    newDeadline,
}) => {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;

    if (!apiKey || !from) {
        throw new Error(
            "Subscription notification email is not configured."
        );
    }

    if (
        typeof to !== "string" ||
        !to.trim() ||
        typeof schoolName !== "string" ||
        !schoolName.trim() ||
        !["trial", "grace_period"].includes(extensionType) ||
        !Number.isInteger(addedDays) ||
        addedDays < 1 ||
        !previousDeadline ||
        !newDeadline
    ) {
        throw new Error(
            "Valid subscription extension email details are required."
        );
    }

    const previousDate = new Date(previousDeadline);
    const newDate = new Date(newDeadline);

    if (
        Number.isNaN(previousDate.getTime()) ||
        Number.isNaN(newDate.getTime())
    ) {
        throw new Error("Valid subscription extension dates are required.");
    }

    const safeRecipientName = escapeHtml(recipientName || "Principal");
    const safeSchoolName = escapeHtml(schoolName.trim());

    const extensionLabel =
        extensionType === "trial" ? "Free trial" : "Grace period";

    const formatDate = (date) =>
        date.toLocaleString("en-NG", {
            dateStyle: "long",
            timeStyle: "short",
            timeZone: "Africa/Lagos",
        });

    const previousDateText = formatDate(previousDate);
    const newDateText = formatDate(newDate);

    const resend = new Resend(apiKey);

    const { data, error } = await resend.emails.send({
        from,
        to: to.trim(),
        subject: `${extensionLabel} extended - WWS-EduSuite`,
        text: [
            `Hello ${recipientName || "Principal"},`,
            "",
            `The ${extensionLabel.toLowerCase()} period for ${schoolName.trim()} has been extended by ${addedDays} day(s).`,
            "",
            `Previous deadline: ${previousDateText} (Nigeria time).`,
            `New deadline: ${newDateText} (Nigeria time).`,
            "",
            "This change was made by an authorized WWS-EduSuite platform administrator.",
            "",
            "If you have questions about this change, please contact WWS-EduSuite support.",
            "",
            "WWS-EduSuite",
        ].join("\n"),
               html: emailLayout(
            "Subscription Period Extended",
            `
                <h2>${escapeHtml(extensionLabel)} extended</h2>

                <p>Hello ${safeRecipientName},</p>

                <p>
                    The ${escapeHtml(extensionLabel.toLowerCase())}
                    period for <strong>${safeSchoolName}</strong>
                    has been extended by
                    <strong>${addedDays} day(s)</strong>.
                </p>

                <div style="margin:24px 0;padding:18px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;">
                    <p style="margin:0 0 12px;">
                        <strong>Previous deadline:</strong><br />
                        ${escapeHtml(previousDateText)} (Nigeria time)
                    </p>

                    <p style="margin:0;">
                        <strong>New deadline:</strong><br />
                        ${escapeHtml(newDateText)} (Nigeria time)
                    </p>
                </div>

                <p>
                    This change was made by an authorized
                    WWS-EduSuite platform administrator.
                </p>

                <p>
                    If you have questions about this change,
                    please contact WWS-EduSuite support.
                </p>
            `
        ),
    });

    if (error) {
        throw new Error(
            `Resend could not send the subscription notification: ${error.message}`
        );
    }

    if (!data?.id) {
        throw new Error(
            "Resend did not confirm acceptance of the subscription notification."
        );
    }

    return {
        messageId: data.id,
    };
};


// Generic delivery layer for centrally rendered transactional notifications.
export const sendNotificationEmail = async ({
    to,
    subject,
    text,
    html,
}) => {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;

    if (!apiKey || !from) {
        throw new Error(
            "Notification email delivery is not configured. Check RESEND_API_KEY and RESEND_FROM_EMAIL."
        );
    }

    if (
        typeof to !== "string" ||
        !to.trim() ||
        typeof subject !== "string" ||
        !subject.trim() ||
        typeof text !== "string" ||
        !text.trim() ||
        typeof html !== "string" ||
        !html.trim()
    ) {
        throw new Error(
            "A valid recipient, subject, text body, and HTML body are required."
        );
    }

    const resend = new Resend(apiKey);

    const { data, error } = await resend.emails.send({
        from,
        to: to.trim(),
        subject: subject.trim(),
        text,
        html,
    });

    if (error) {
        throw new Error(
            `Resend could not send the notification email: ${error.message}`
        );
    }

    if (!data?.id) {
        throw new Error(
            "Resend did not confirm acceptance of the notification email."
        );
    }

    return {
        messageId: data.id,
    };
};
