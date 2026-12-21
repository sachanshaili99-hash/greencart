import nodemailer from 'nodemailer';

const getEnv = (key) => (process.env[key] || '').trim();

const isResendConfigured = () =>
    Boolean(getEnv('RESEND_API_KEY') && getEnv('EMAIL_FROM'));

const isSmtpConfigured = () =>
    Boolean(
        getEnv('SMTP_HOST') &&
        getEnv('SMTP_PORT') &&
        getEnv('SMTP_USER') &&
        getEnv('SMTP_PASS')
    );

export const isMailerConfigured = () =>
    isResendConfigured() || isSmtpConfigured();

const buildPasswordResetMessage = (resetUrl) => ({
    subject: 'GreenCart - Reset Your Password',
    text: [
        'We received a request to reset your GreenCart password.',
        '',
        'Use the link below within 15 minutes to set a new password:',
        resetUrl,
        '',
        'If you did not request a password reset, you can safely ignore this email.',
    ].join('\n'),
    html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #1f2937; max-width: 520px; margin: 0 auto;">
            <h2 style="color: #4fbf8b; margin-bottom: 12px;">Reset Your GreenCart Password</h2>
            <p>We received a request to reset your GreenCart password.</p>
            <p>Click the button below within <strong>15 minutes</strong> to choose a new password:</p>
            <p style="margin: 24px 0;">
                <a href="${resetUrl}" style="display: inline-block; background-color: #4fbf8b; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600;">
                    Reset Password
                </a>
            </p>
            <p style="font-size: 13px; color: #6b7280; word-break: break-all;">
                If the button does not work, copy and paste this link into your browser:<br />
                <a href="${resetUrl}" style="color: #4fbf8b;">${resetUrl}</a>
            </p>
            <p style="font-size: 13px; color: #6b7280;">
                If you did not request a password reset, you can safely ignore this email.
            </p>
        </div>
    `,
});

const sendWithResend = async ({ to, subject, text, html }) => {
    const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${getEnv('RESEND_API_KEY')}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            from: getEnv('EMAIL_FROM'),
            to: [to],
            subject,
            text,
            html,
        }),
    });

    if (!response.ok) {
        const body = await response.text().catch(() => '');
        const err = new Error(
            `Resend API error (${response.status})${body ? `: ${body}` : ''}`
        );
        err.statusCode = 502;
        throw err;
    }
};

const sendWithSmtp = async ({ to, subject, text, html }) => {
    const port = Number(getEnv('SMTP_PORT'));
    if (!Number.isFinite(port) || port <= 0) {
        const err = new Error('SMTP_PORT is invalid.');
        err.statusCode = 500;
        throw err;
    }

    const transporter = nodemailer.createTransport({
        host: getEnv('SMTP_HOST'),
        port,
        secure: port === 465,
        auth: {
            user: getEnv('SMTP_USER'),
            pass: getEnv('SMTP_PASS'),
        },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
    });

    await transporter.sendMail({
        from: getEnv('EMAIL_FROM') || getEnv('SMTP_USER'),
        to,
        subject,
        text,
        html,
    });
};

export const sendPasswordResetEmail = async ({ to, resetUrl }) => {
    if (!isMailerConfigured()) {
        const err = new Error('Email service is not configured on the server.');
        err.statusCode = 503;
        throw err;
    }

    const message = buildPasswordResetMessage(resetUrl);

    if (isResendConfigured()) {
        await sendWithResend({ to, ...message });
        return;
    }

    await sendWithSmtp({ to, ...message });
};
