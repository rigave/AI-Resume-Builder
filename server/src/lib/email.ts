import { env } from "../env";
import { ApiError } from "./errors";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

function clientBaseUrl() {
  const first = env.CLIENT_URL.split(",")[0]?.trim() || "http://localhost:5173";
  return first.replace(/\/+$/, "");
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function layout(title: string, body: string) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f7f5fa;font-family:Arial,Helvetica,sans-serif;color:#18181b;">
    <div style="max-width:520px;margin:0 auto;padding:32px 20px;">
      <div style="background:#ffffff;border:1px solid #e9e4f1;border-radius:16px;padding:32px;">
        <p style="margin:0 0 20px;font-size:18px;font-weight:700;color:#7209b7;">MG World</p>
        <h1 style="margin:0 0 16px;font-size:24px;line-height:1.25;">${title}</h1>
        ${body}
        <p style="margin:28px 0 0;font-size:12px;line-height:1.6;color:#71717a;">
          This is an automated message from MG World AI Resume Builder. If you did not request it, you can ignore this email.
        </p>
      </div>
    </div>
  </body>
</html>`;
}

async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<boolean> {
  if (!env.RESEND_API_KEY) {
    if (env.NODE_ENV === "production") {
      throw new ApiError(503, "Email delivery is not configured on the server");
    }

    // Local development works without an email provider: the code or link is
    // printed to the API console (and the API returns devCode when relevant).
    console.info(
      `\n[email:dev] To: ${input.to}\nSubject: ${input.subject}\n${input.text}\n`,
    );
    return false;
  }

  let response: Response;
  try {
    response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    console.error("Resend request failed", error);
    throw new ApiError(502, "Could not send email. Please try again.");
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error("Resend rejected the email", response.status, detail);
    throw new ApiError(502, "Could not send email. Please try again.");
  }

  return true;
}

export function assertEmailConfigured() {
  if (!env.RESEND_API_KEY && env.NODE_ENV === "production") {
    throw new ApiError(503, "Email delivery is not configured on the server");
  }
}

export async function sendVerificationEmail(input: {
  to: string;
  name: string;
  code: string;
}) {
  const name = escapeHtml(input.name || "there");
  const code = escapeHtml(input.code);

  return sendEmail({
    to: input.to,
    subject: "Your MG World verification code",
    text: `Hi ${input.name || "there"},\n\nYour MG World verification code is ${input.code}.\nIt expires in 15 minutes.\n\nIf you did not create an account, ignore this email.`,
    html: layout(
      "Verify your email",
      `<p style="margin:0 0 16px;font-size:14px;line-height:1.6;">Hi ${name},</p>
       <p style="margin:0 0 20px;font-size:14px;line-height:1.6;">Use this code to finish creating your MG World account:</p>
       <div style="margin:0 0 20px;padding:16px;border-radius:12px;background:#f4ecfb;text-align:center;font-size:30px;font-weight:700;letter-spacing:8px;color:#7209b7;">${code}</div>
       <p style="margin:0;font-size:13px;line-height:1.6;color:#52525b;">The code expires in 15 minutes.</p>`,
    ),
  });
}

export async function sendPasswordResetEmail(input: {
  to: string;
  name: string;
  token: string;
}) {
  const name = escapeHtml(input.name || "there");
  const resetUrl = `${clientBaseUrl()}/reset-password?token=${encodeURIComponent(input.token)}`;

  return sendEmail({
    to: input.to,
    subject: "Reset your MG World password",
    text: `Hi ${input.name || "there"},\n\nReset your MG World password with this link (valid for 30 minutes):\n${resetUrl}\n\nIf you did not request a reset, ignore this email.`,
    html: layout(
      "Reset your password",
      `<p style="margin:0 0 16px;font-size:14px;line-height:1.6;">Hi ${name},</p>
       <p style="margin:0 0 20px;font-size:14px;line-height:1.6;">We received a request to reset your MG World password. This link is valid for 30 minutes.</p>
       <p style="margin:0 0 20px;"><a href="${resetUrl}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#7209b7;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;">Reset password</a></p>
       <p style="margin:0;font-size:12px;line-height:1.6;color:#71717a;word-break:break-all;">Or paste this link into your browser:<br />${resetUrl}</p>`,
    ),
  });
}
