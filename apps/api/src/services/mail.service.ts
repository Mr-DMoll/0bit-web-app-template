import { Resend } from "resend";
import { APP as APP_INFO } from "@repo/types";
import env from "../config/env.config.js";

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;
const FROM = `${env.EMAIL_FROM_NAME} <${env.SENDER_EMAIL}>`;
const APP = APP_INFO.name;

const article = (word: string) => (/^[aeiou]/i.test(word) ? `an ${word}` : `a ${word}`);

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function send(to: string, subject: string, html: string, text: string): Promise<boolean> {
  if (!resend) {
    if (env.isProduction) {
      // Not configured: report "not sent" so the Super Admin is told to share the link themselves.
      console.warn(`[mail] not sent (no RESEND_API_KEY): ${subject}`);
      return false;
    }
    // Local development: show what would have been sent.
    console.log(`[mail:dev] to=${to} subject="${subject}"\n${text}`);
    return true;
  }
  const { error } = await resend.emails.send({ from: FROM, to, subject, html, text });
  if (error) {
    console.error("[mail] send failed:", error.message);
    return false;
  }
  return true;
}

/**
 * Tells someone they were added as an Admin or Manager. Notification only:
 * the account already exists. There is no secret link; they sign in with the
 * Google account for this email, which proves who they are.
 */
export function sendStaffInviteEmail(to: string, firstName: string, roleLabel: string) {
  const url = `${env.FRONTEND_ORIGIN}/login`;
  const name = escapeHtml(firstName);

  const text = [
    `Hi ${firstName},`,
    ``,
    `You have been added as ${article(roleLabel)} on ${APP}.`,
    `Go to ${url} and choose Continue with Google, using the Google account for ${to}.`,
    ``,
    `If you were not expecting this, you can ignore this email.`,
  ].join("\n");

  const html = `
  <div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:520px;margin:0 auto;padding:32px;color:#16201c">
    <p style="font-size:13px;color:#5b6863;margin:0 0 24px">${APP}</p>
    <h1 style="font-size:20px;margin:0 0 16px">You have been added as ${article(roleLabel)}</h1>
    <p>Hi ${name},</p>
    <p>Your ${roleLabel} account is ready. Go to the sign-in page and choose <strong>Continue with Google</strong>, using the Google account for <strong>${escapeHtml(to)}</strong>.</p>
    <p style="margin:28px 0">
      <a href="${url}" style="display:inline-block;padding:12px 20px;background:#0f6e56;color:#fff;border-radius:8px;text-decoration:none;font-weight:600">Sign in with Google</a>
    </p>
    <p style="font-size:13px;color:#5b6863">If you were not expecting this email, you can ignore it.</p>
  </div>`;

  return send(to, `You have been added as ${article(roleLabel)} on ${APP}`, html, text);
}
