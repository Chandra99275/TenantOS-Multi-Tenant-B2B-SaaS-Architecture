import nodemailer from "nodemailer";

const smtpConfig = {
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
};

let transporter = null;

const getTransporter = () => {
  if (!smtpConfig.host || !smtpConfig.auth.user || !smtpConfig.auth.pass) {
    throw new Error("SMTP configuration is incomplete.");
  }

  if (!transporter) {
    transporter = nodemailer.createTransport(smtpConfig);
  }

  return transporter;
};

const escapeHtml = (value = "") =>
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

export const sendEmail = async ({
  to,
  subject,
  text,
  html,
}) => {
  if (!to || !subject || (!text && !html)) {
    throw new Error("Recipient, subject, and email content are required.");
  }

  const mailer = getTransporter();

  return mailer.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html,
  });
};

export const sendInvitationEmail = async ({
  email,
  inviterName,
  organizationName,
  invitationUrl,
}) => {
  const safeInviter = escapeHtml(inviterName);
  const safeOrganization = escapeHtml(organizationName);
  const safeUrl = escapeHtml(invitationUrl);

  return sendEmail({
    to: email,
    subject: `Invitation to join ${organizationName} on TenantOS`,
    text: `${inviterName} invited you to join ${organizationName} on TenantOS. Accept your invitation: ${invitationUrl}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
        <h2>You're invited to TenantOS</h2>
        <p>${safeInviter} invited you to join
        <strong>${safeOrganization}</strong>.</p>
        <p>
          <a href="${safeUrl}"
             style="display:inline-block;padding:12px 20px;background:#1d4ed8;color:#fff;text-decoration:none;border-radius:6px">
            Accept invitation
          </a>
        </p>
        <p>If you were not expecting this invitation, you can ignore this email.</p>
      </div>
    `,
  });
};

export const sendPasswordResetEmail = async ({
  email,
  resetUrl,
}) => {
  const safeUrl = escapeHtml(resetUrl);

  return sendEmail({
    to: email,
    subject: "Reset your TenantOS password",
    text: `Use this link to reset your password: ${resetUrl}`,
    html: `
      <div style="font-family:Arial,sans-serif">
        <h2>Password reset</h2>
        <p>We received a request to reset your password.</p>
        <a href="${safeUrl}">Reset password</a>
        <p>If you did not request this, ignore this email.</p>
      </div>
    `,
  });
};

export const sendVerificationEmail = async ({
  email,
  verificationUrl,
}) => {
  const safeUrl = escapeHtml(verificationUrl);

  return sendEmail({
    to: email,
    subject: "Verify your TenantOS email",
    text: `Verify your email address: ${verificationUrl}`,
    html: `
      <div style="font-family:Arial,sans-serif">
        <h2>Verify your email</h2>
        <p>Please verify your email address to continue.</p>
        <a href="${safeUrl}">Verify email</a>
      </div>
    `,
  });
};

export default {
  sendEmail,
  sendInvitationEmail,
  sendPasswordResetEmail,
  sendVerificationEmail,
};