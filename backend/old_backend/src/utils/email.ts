import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import logger from './logger.js';

dotenv.config({ override: true });

function getSmtpConfig() {
  dotenv.config({ override: true });

  return {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM ?? 'no-reply@example.com',
  };
}

export async function sendOtpEmail(to: string, code: string, subject: string) {
  const html = `
    <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
      <h2 style="color: #1d4ed8;">${subject}</h2>
      <p>Your verification code is:</p>
      <p style="font-size: 24px; font-weight: 700; letter-spacing: 0.2em; margin: 16px 0;">${code}</p>
      <p>This code expires in 10 minutes.</p>
      <p>If you did not request this code, please ignore this message.</p>
      <hr style="margin: 24px 0;" />
      <p style="font-size: 12px; color: #6b7280;">Project Supervision System</p>
    </div>
  `;

  const { host, port, user, pass, from } = getSmtpConfig();

  if (!host || !user || !pass) {
    logger.warn('SMTP not configured — email not sent. Logging simulated email.');
    logger.info(`SIMULATED EMAIL to=${to} subject=${subject} body=${html}`);
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const info = await transporter.sendMail({
      from,
      to,
      subject,
      html,
    });
    logger.info(`Email sent to ${to} subject="${subject}" messageId=${(info as any).messageId ?? 'unknown'}`);
  } catch (err) {
    logger.error(`Failed to send email to ${to}: ${String(err)}`);
    throw err;
  }
}

export async function sendPasswordResetEmail(to: string, resetLink: string) {
  const html = `
    <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
      <h2 style="color: #1d4ed8;">Reset your password</h2>
      <p>We received a request to reset your Project Supervision password.</p>
      <p><a href="${resetLink}" style="display: inline-block; padding: 12px 18px; background: #1d4ed8; color: #fff; text-decoration: none; border-radius: 8px;">Reset password</a></p>
      <p>This link expires in 30 minutes and can only be used once.</p>
      <p>If you did not request this, you can safely ignore this email.</p>
      <hr style="margin: 24px 0;" />
      <p style="font-size: 12px; color: #6b7280;">Project Supervision System</p>
    </div>
  `;

  const { host, port, user, pass, from } = getSmtpConfig();

  if (!host || !user || !pass) {
    logger.warn('SMTP not configured — password reset email not sent. Logging simulated email.');
    logger.info(`SIMULATED EMAIL to=${to} subject=Password Reset body=${html}`);
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const info = await transporter.sendMail({
      from,
      to,
      subject: 'Reset your Project Supervision password',
      html,
    });
    logger.info(`Password reset email sent to ${to} messageId=${(info as any).messageId ?? 'unknown'}`);
  } catch (err) {
    logger.error(`Failed to send password reset email to ${to}: ${String(err)}`);
    throw err;
  }
}

export async function sendNotificationEmail(to: string, subject: string, messagePreview: string, senderName?: string) {
  const html = `
    <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
      <h2 style="color: #1d4ed8;">${subject}</h2>
      <p>${senderName ? `You have a new message from <strong>${senderName}</strong>.` : 'You have a new message.'}</p>
      <div style="padding: 16px; background: #f4f7ff; border-radius: 12px; margin: 16px 0;">
        <p style="margin: 0; font-size: 14px; color: #1f2937;">${messagePreview}</p>
      </div>
      <p>Open the Project Supervision System to read and reply.</p>
      <hr style="margin: 24px 0;" />
      <p style="font-size: 12px; color: #6b7280;">Project Supervision System</p>
    </div>
  `;

  const { host, port, user, pass, from } = getSmtpConfig();

  if (!host || !user || !pass) {
    logger.warn('SMTP not configured — notification email not sent. Logging simulated email.');
    logger.info(`SIMULATED EMAIL to=${to} subject=${subject} body=${html}`);
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const info = await transporter.sendMail({
      from,
      to,
      subject,
      html,
    });
    logger.info(`Notification email sent to ${to} subject="${subject}" messageId=${(info as any).messageId ?? 'unknown'}`);
  } catch (err) {
    logger.error(`Failed to send notification email to ${to}: ${String(err)}`);
    throw err;
  }
}
