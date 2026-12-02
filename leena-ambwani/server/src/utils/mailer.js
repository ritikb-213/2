import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!env.smtp.host) return null;

  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
  });
  return transporter;
}

/**
 * Sends a password reset email via configured SMTP, or logs the link to the
 * server console in non-production environments when SMTP is not configured.
 */
export async function sendPasswordResetEmail({ to, name, resetUrl }) {
  const mailer = getTransporter();
  if (!mailer) {
    if (!env.isProd) {
      console.log(`\n[CMS Password Reset] Link for ${to} (valid 15 min):\n${resetUrl}\n`);
      return { delivered: 'console' };
    }
    throw new Error('SMTP is not configured for password reset emails.');
  }

  await mailer.sendMail({
    from: env.smtp.from,
    to,
    subject: 'Password Reset — Leena Ambwani & Associates CMS',
    text: `Hello ${name || 'Admin'},\n\nUse the link below to reset your CMS password (valid for 15 minutes):\n\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
    html: `
      <p>Hello ${name || 'Admin'},</p>
      <p>Use the link below to reset your CMS password (valid for 15 minutes):</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>If you did not request this, you can safely ignore this email.</p>
    `,
  });

  return { delivered: 'smtp' };
}
