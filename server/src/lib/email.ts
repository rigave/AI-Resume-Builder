import sgMail, { type MailDataRequired } from "@sendgrid/mail";
import nodemailer, { type Transport, type Transporter } from "nodemailer";
import type MailMessage from "nodemailer/lib/mailer/mail-message";
import { env } from "../env";
import { ApiError } from "./errors";

type SendGridInfo = {
  messageId: string;
  accepted: string[];
  rejected: string[];
  response: string;
};

type NormalizedAddress = {
  email: string;
  name?: string;
};

function toAddress(value: unknown): NormalizedAddress | undefined {
  if (!value) return undefined;

  if (Array.isArray(value)) {
    for (const entry of value) {
      const address = toAddress(entry);
      if (address) return address;
    }
    return undefined;
  }

  if (typeof value === "string") {
    const email = value.trim();
    return email ? { email } : undefined;
  }

  if (typeof value === "object" && "address" in value) {
    const record = value as { address?: unknown; name?: unknown };
    const email = typeof record.address === "string" ? record.address.trim() : "";
    if (!email) return undefined;

    const name = typeof record.name === "string" ? record.name.trim() : "";
    return name ? { email, name } : { email };
  }

  return undefined;
}

function toAddresses(value: unknown): NormalizedAddress[] {
  if (Array.isArray(value)) {
    return value.flatMap((entry) => {
      const address = toAddress(entry);
      return address ? [address] : [];
    });
  }

  const address = toAddress(value);
  return address ? [address] : [];
}

function sendGridErrorMessage(error: unknown) {
  const candidate = error as {
    message?: string;
    response?: { body?: { errors?: Array<{ message?: string }> } };
  };
  const details = candidate.response?.body?.errors
    ?.map((entry) => entry.message)
    .filter((message): message is string => Boolean(message));

  return details?.length
    ? details.join("; ")
    : candidate.message || "SendGrid request failed";
}

// Render's free web services block outbound SMTP ports, so Nodemailer hands
// each normalized message to SendGrid's HTTPS API instead of opening SMTP.
class SendGridTransport implements Transport<SendGridInfo> {
  name = "SendGrid";
  version = "1.0.0";

  constructor(apiKey: string) {
    sgMail.setApiKey(apiKey);
    sgMail.setTimeout(10_000);
  }

  send(
    mail: MailMessage<SendGridInfo>,
    callback: (error: Error | null, info: SendGridInfo) => void,
  ) {
    mail.normalize((error, source) => {
      if (error || !source) {
        callback(
          error ?? new Error("Could not prepare the email"),
          null as unknown as SendGridInfo,
        );
        return;
      }

      const to = toAddresses(source.to);
      const from = toAddress(source.from);
      if (!to.length || !from) {
        callback(
          new Error("Email sender or recipient is missing"),
          null as unknown as SendGridInfo,
        );
        return;
      }

      const message: MailDataRequired = {
        to,
        from,
        subject: source.subject ?? "",
        text: typeof source.text === "string" ? source.text : "",
        html: typeof source.html === "string" ? source.html : "",
      };

      sgMail
        .send(message)
        .then(([response]) => {
          callback(null, {
            messageId: String(response.headers["x-message-id"] ?? ""),
            accepted: to.map((address) => address.email),
            rejected: [],
            response: String(response.statusCode),
          });
        })
        .catch((sendError: unknown) => {
          callback(
            new Error(sendGridErrorMessage(sendError)),
            null as unknown as SendGridInfo,
          );
        });
    });
  }
}

let transporter: Transporter<SendGridInfo> | null = null;

function getTransporter(): Transporter<SendGridInfo> {
  if (!env.SENDGRID_API_KEY) {
    throw new ApiError(503, "Email delivery is not configured on the server");
  }

  if (!transporter) {
    transporter = nodemailer.createTransport(
      new SendGridTransport(env.SENDGRID_API_KEY),
    ) as unknown as Transporter<SendGridInfo>;
  }

  return transporter;
}

function isProductionRuntime() {
  return env.NODE_ENV === "production" || env.RENDER === "true";
}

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
  if (!env.SENDGRID_API_KEY) {
    if (isProductionRuntime()) {
      throw new ApiError(503, "Email delivery is not configured on the server");
    }

    // Local development works without an email provider: the code or link is
    // printed to the API console (and the API returns devCode when relevant).
    console.info(
      `\n[email:dev] To: ${input.to}\nSubject: ${input.subject}\n${input.text}\n`,
    );
    return false;
  }

  if (!env.EMAIL_FROM) {
    throw new ApiError(503, "Email sender is not configured on the server");
  }

  try {
    const info = await getTransporter().sendMail({
      from: env.EMAIL_FROM,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
    });

    if (info.rejected?.length) {
      console.error("SendGrid rejected the recipient", info.rejected);
      throw new ApiError(502, "Could not send email. Please try again.");
    }

    console.info(`[email] Sent "${input.subject}" to ${input.to} (${info.messageId})`);
    return true;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    console.error(
      "SendGrid email failed",
      error instanceof Error ? error.message : error,
    );
    throw new ApiError(502, "Could not send email. Please try again.");
  }
}

export function assertEmailConfigured() {
  if (
    isProductionRuntime() &&
    (!env.SENDGRID_API_KEY || !env.EMAIL_FROM)
  ) {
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
