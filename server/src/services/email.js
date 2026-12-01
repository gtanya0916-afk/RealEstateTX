// Email notifications. Real path: nodemailer over SMTP_* env vars.
// Stub path (no SMTP_* configured): logs to console and resolves — never throws,
// so a missing mail server never breaks an inquiry/valuation/consultation submission.
import nodemailer from 'nodemailer';

function smtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

let transporter = null;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

export async function send({ to, subject, text }) {
  if (!smtpConfigured()) {
    console.log(`[email:stub] to=${to} subject="${subject}"\n${text}`);
    return { stubbed: true };
  }
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER;
  const info = await getTransporter().sendMail({ from, to, subject, text });
  return { stubbed: false, messageId: info.messageId };
}

const AGENT_EMAIL = process.env.EMAIL_FROM || 'tanya@trinitytexasrealty.example';

export async function sendInquiryNotification(inquiry) {
  return send({
    to: AGENT_EMAIL,
    subject: `New inquiry: ${inquiry.listingAddress || 'General'}`,
    text: `From: ${inquiry.name} <${inquiry.email}>\n\n${inquiry.message || ''}`,
  });
}

export async function sendValuationNotification(req) {
  return send({
    to: AGENT_EMAIL,
    subject: `New home valuation request: ${req.address}`,
    text: `From: ${req.name} <${req.email}>\nTimeframe: ${req.timeframe || 'not specified'}\nAddress: ${req.address}`,
  });
}

export async function sendConsultationNotification(req) {
  return send({
    to: AGENT_EMAIL,
    subject: `New consultation request from ${req.name}`,
    text: `From: ${req.name} <${req.email}>\nRole: ${req.role || 'not specified'}\nRequested: ${req.date || ''} ${req.time || ''}`,
  });
}
