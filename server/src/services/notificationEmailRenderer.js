import { emailLayout, escapeHtml } from "./emailBranding.js";

const requireText = (value, fieldName) => {
    if (typeof value !== "string" || !value.trim()) {
        throw new Error(`A valid ${fieldName} is required.`);
    }

    return value.trim();
};

const validateUrl = (value, fieldName) => {
    const parsedUrl = new URL(requireText(value, fieldName));

    if (
        !["http:", "https:"].includes(parsedUrl.protocol) ||
        parsedUrl.username ||
        parsedUrl.password
    ) {
        throw new Error(`A valid ${fieldName} is required.`);
    }

    return parsedUrl.href;
};

const formatDate = (value, fieldName) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        throw new Error(`A valid ${fieldName} is required.`);
    }

    return date.toLocaleString("en-NG", {
        dateStyle: "long",
        timeStyle: "short",
        timeZone: "Africa/Lagos",
    });
};


const renderSchoolWelcome = (payload) => {
    const recipientName = requireText(
        payload.recipientName,
        "recipient name"
    );
    const schoolName = requireText(payload.schoolName, "school name");

    const guideUrl = validateUrl(
        process.env.WWS_SETUP_GUIDE_URL,
        "setup guide URL"
    );

    const dashboardUrl = payload.dashboardUrl
        ? validateUrl(payload.dashboardUrl, "dashboard URL")
        : null;

    const safeName = escapeHtml(recipientName);
    const safeSchool = escapeHtml(schoolName);
    const safeGuideUrl = escapeHtml(guideUrl);
    const safeDashboardUrl = dashboardUrl
        ? escapeHtml(dashboardUrl)
        : null;

    const text = [
        `Hello ${recipientName},`,
        "",
        `Welcome to WWS-EduSuite! The account for ${schoolName} has been successfully created.`,
        "",
        "We're excited to help you manage your school's academic and administrative activities.",
        "",
        "Here's how to get started:",
        "1. Sign in to your school's dashboard.",
        "2. Complete your school profile and academic setup.",
        "3. Add staff members and students.",
        "4. Explore the available management tools.",
        "",
        `Download the WWS-EduSuite setup manual and user guide: ${guideUrl}`,
        ...(dashboardUrl ? [`Open your school dashboard: ${dashboardUrl}`] : []),
        "",
        "WWS-EduSuite is a product of WeMoren Web Services.",
        "This is an automated message. Please do not reply directly to this email.",
    ].join("\n");

    const dashboardButton = safeDashboardUrl
        ? `
            <p style="margin:28px 0;text-align:center;">
                <a href="${safeDashboardUrl}" style="display:inline-block;padding:13px 22px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:bold;">
                    Open School Dashboard
                </a>
            </p>
        `
        : "";

    const html = emailLayout(
        "Welcome to WWS-EduSuite",
        `
            <h2>Welcome to WWS-EduSuite!</h2>
            <p>Hello ${safeName},</p>
            <p>
                The account for <strong>${safeSchool}</strong> has been
                successfully created.
            </p>
            <p>
                We're excited to help you manage your school's academic
                and administrative activities more efficiently.
            </p>
            <p><strong>Here's how to get started:</strong></p>
            <ol>
                <li>Sign in to your school's dashboard.</li>
                <li>Complete your school profile and academic setup.</li>
                <li>Add staff members and students.</li>
                <li>Explore the available management tools.</li>
            </ol>
            ${dashboardButton}
            <div style="margin:24px 0;padding:20px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;">
                <h3 style="margin:0 0 10px;color:#1d4ed8;">
                    Need help getting started?
                </h3>
                <p style="margin:0 0 16px;">
                    Download the setup manual and user guide for
                    step-by-step instructions.
                </p>
                <p style="margin:0;text-align:center;">
                    <a href="${safeGuideUrl}" style="display:inline-block;padding:13px 22px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:bold;">
                        Download Setup Manual
                    </a>
                </p>
                <p style="margin:14px 0 0;font-size:12px;overflow-wrap:anywhere;">
                    If the button does not work, use this link:<br />
                    <a href="${safeGuideUrl}" style="color:#2563eb;">${safeGuideUrl}</a>
                </p>
            </div>
            <p>We're glad to have your school on board.</p>
            <p>WeMoren Web Services</p>
        `
    );

    return {
        subject: "Welcome to WWS-EduSuite",
        text,
        html,
    };
};

const renderSubscriptionExtension = (payload, extensionType) => {
    const recipientName = payload.recipientName === undefined || payload.recipientName === null ? "Principal" : requireText(payload.recipientName, "recipient name");
    const schoolName = requireText(payload.schoolName, "school name");

    if (
        !Number.isInteger(payload.addedDays) ||
        payload.addedDays < 1
    ) {
        throw new Error("A valid number of added days is required.");
    }

    const previousDateText = formatDate(
        payload.previousDeadline,
        "previous deadline"
    );
    const newDateText = formatDate(
        payload.newDeadline,
        "new deadline"
    );

    const extensionLabel =
        extensionType === "trial"
            ? "Free trial"
            : "Grace period";

    const safeRecipientName = escapeHtml(recipientName);
    const safeSchoolName = escapeHtml(schoolName);

    return {
        subject: `${extensionLabel} extended - WWS-EduSuite`,
        text: [
            `Hello ${recipientName},`,
            "",
            `The ${extensionLabel.toLowerCase()} period for ${schoolName} has been extended by ${payload.addedDays} day(s).`,
            "",
            `Previous deadline: ${previousDateText} (Nigeria time).`,
            `New deadline: ${newDateText} (Nigeria time).`,
            "",
            "This change was made by an authorized WWS-EduSuite platform administrator.",
            "",
            "If you have questions about this change, please contact WWS-EduSuite support.",
            "",
            "WWS-EduSuite is a product of WeMoren Web Services.",
            "This is an automated message. Please do not reply directly to this email.",
        ].join("\n"),
        html: emailLayout(
            `${extensionLabel} extended`,
            `
                <h2>${escapeHtml(extensionLabel)} extended</h2>
                <p>Hello ${safeRecipientName},</p>
                <p>
                    The ${escapeHtml(extensionLabel.toLowerCase())}
                    period for <strong>${safeSchoolName}</strong>
                    has been extended by
                    <strong>${payload.addedDays} day(s)</strong>.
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
    };
};

const renderSubscriptionActivated = (payload) => {
    const recipientName = payload.recipientName === undefined || payload.recipientName === null ? "Principal" : requireText(payload.recipientName, "recipient name");
    const schoolName = requireText(payload.schoolName, "school name");
    const startDateText = formatDate(payload.startDate, "subscription start date");
    const endDateText = formatDate(payload.endDate, "subscription end date");

    const activationType = payload.activationType;

    if (!["manual", "payment"].includes(activationType)) {
        throw new Error("A valid subscription activation type is required.");
    }

    const activationMessage =
        activationType === "manual"
            ? "Your subscription was activated by an authorized WWS-EduSuite platform administrator."
            : "Your subscription has been activated following confirmation of your payment.";

    return {
        subject: "Subscription activated - WWS-EduSuite",
        text: [
            `Hello ${recipientName},`,
            "",
            `The subscription for ${schoolName} is now active.`,
            "",
            activationMessage,
            "",
            `Subscription start: ${startDateText} (Nigeria time).`,
            `Subscription end: ${endDateText} (Nigeria time).`,
            "",
            "Thank you for using WWS-EduSuite.",
            "",
            "WWS-EduSuite is a product of WeMoren Web Services.",
            "This is an automated message. Please do not reply directly to this email.",
        ].join("\n"),
        html: emailLayout(
            "Subscription activated",
            `
                <h2>Subscription activated</h2>
                <p>Hello ${escapeHtml(recipientName)},</p>
                <p>
                    The subscription for
                    <strong>${escapeHtml(schoolName)}</strong>
                    is now active.
                </p>
                <p>${escapeHtml(activationMessage)}</p>
                <div style="margin:24px 0;padding:18px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;">
                    <p style="margin:0 0 12px;">
                        <strong>Subscription start:</strong><br />
                        ${escapeHtml(startDateText)} (Nigeria time)
                    </p>
                    <p style="margin:0;">
                        <strong>Subscription end:</strong><br />
                        ${escapeHtml(endDateText)} (Nigeria time)
                    </p>
                </div>
                <p>Thank you for using WWS-EduSuite.</p>
            `
        ),
    };
};

const renderPaymentConfirmed = (payload) => {
    const recipientName = payload.recipientName === undefined || payload.recipientName === null ? "Principal" : requireText(payload.recipientName, "recipient name");
    const schoolName = requireText(payload.schoolName, "school name");
    const paymentReference = requireText(
        payload.paymentReference,
        "payment reference"
    );
    const currency = requireText(payload.currency, "payment currency");

    if (
        typeof payload.amount !== "number" ||
        !Number.isFinite(payload.amount) ||
        payload.amount < 0
    ) {
        throw new Error("A valid payment amount is required.");
    }

    const paidAtText = formatDate(payload.paidAt, "payment date");
    const amountText = new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency,
    }).format(payload.amount);

    return {
        subject: "Payment confirmed - WWS-EduSuite",
        text: [
            `Hello ${recipientName},`,
            "",
            `We have successfully confirmed the subscription payment for ${schoolName}.`,
            "",
            `Amount: ${amountText}`,
            `Payment reference: ${paymentReference}`,
            `Payment date: ${paidAtText} (Nigeria time).`,
            "",
            "Thank you for choosing WWS-EduSuite.",
            "",
            "WWS-EduSuite is a product of WeMoren Web Services.",
            "This is an automated message. Please do not reply directly to this email.",
        ].join("\n"),
        html: emailLayout(
            "Payment confirmed",
            `
                <h2>Payment confirmed</h2>
                <p>Hello ${escapeHtml(recipientName)},</p>
                <p>
                    We have successfully confirmed the subscription
                    payment for <strong>${escapeHtml(schoolName)}</strong>.
                </p>
                <div style="margin:24px 0;padding:18px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;">
                    <p style="margin:0 0 12px;">
                        <strong>Amount:</strong><br />
                        ${escapeHtml(amountText)}
                    </p>
                    <p style="margin:0 0 12px;">
                        <strong>Payment reference:</strong><br />
                        ${escapeHtml(paymentReference)}
                    </p>
                    <p style="margin:0;">
                        <strong>Payment date:</strong><br />
                        ${escapeHtml(paidAtText)} (Nigeria time)
                    </p>
                </div>
                <p>Thank you for choosing WWS-EduSuite.</p>
            `
        ),
    };
};

export const renderNotificationEmail = ({ eventType, payload }) => {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        throw new Error("A valid notification payload is required.");
    }

    switch (eventType) {
        case "school_welcome":
            return renderSchoolWelcome(payload);

        case "trial_extended":
            return renderSubscriptionExtension(payload, "trial");

        case "grace_period_extended":
            return renderSubscriptionExtension(payload, "grace_period");

        case "subscription_activated":
            return renderSubscriptionActivated(payload);

        case "payment_confirmed":
            return renderPaymentConfirmed(payload);

        default:
            throw new Error(`Unsupported notification event type: ${eventType}`);
    }
};
