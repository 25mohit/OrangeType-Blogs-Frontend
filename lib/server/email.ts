import { SendMailClient } from "zeptomail";
import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";

function escapeHtml(value: unknown) {
  return String(value ?? "").replace(/[&<>\"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
  })[character] ?? character);
}

export function buildEventEmail(options: Record<string, string>) {
  const preheader = escapeHtml(options.preheader || "OrangeType Blogs notification");
  const eyebrow = escapeHtml(options.eyebrow || "OrangeType Blogs");
  const title = escapeHtml(options.title || "You have a new update");
  const greeting = escapeHtml(options.greetingName || "there");
  const intro = escapeHtml(options.intro || "");
  const label = escapeHtml(options.highlightLabel || "Details");
  const value = escapeHtml(options.highlightValue || "");
  const ctaLabel = escapeHtml(options.ctaLabel || "View now");
  const ctaUrl = escapeHtml(options.ctaUrl || "");
  const outro = escapeHtml(options.outro || "Thanks for being part of OrangeType Blogs.");

  return `<div style="display:none;max-height:0;overflow:hidden">${preheader}</div>
  <div style="max-width:620px;margin:auto;padding:24px;font-family:Arial,sans-serif;color:#172233">
    <p style="color:#ea580c;font-weight:700;text-transform:uppercase">${eyebrow}</p>
    <h1>${title}</h1><p>Hi <strong>${greeting}</strong>,</p><p>${intro}</p>
    ${value ? `<div style="padding:14px;background:#f8fafc;border-radius:10px"><strong>${label}:</strong> ${value}</div>` : ""}
    ${ctaUrl ? `<p><a href="${ctaUrl}" style="display:inline-block;padding:12px 20px;background:#0f172a;color:#fff;border-radius:999px;text-decoration:none">${ctaLabel}</a></p>` : ""}
    <p>${outro}</p></div>`;
}

export async function sendEmail({ to, subject, html, text }: { to: string | string[]; subject: string; html?: string; text?: string }) {
  const recipients = (Array.isArray(to) ? to : to.split(",")).map((email) => email.trim()).filter(Boolean);
  if (!recipients.length) return { delivered: false };

  const fromEmail = process.env.FROM_EMAIL || "no-reply@orangetype.in";
  const fromName = process.env.FROM_NAME || "OrangeType Blogs";
  const from = `"${fromName}" <${fromEmail}>`;

  const sesRegion = process.env.SES_REGION || process.env.AWS_SES_REGION;
  if (sesRegion) {
    try {
      const client = new SESv2Client({ region: sesRegion });
      await client.send(new SendEmailCommand({
        FromEmailAddress: from,
        Destination: { ToAddresses: recipients },
        Content: { Simple: { Subject: { Data: subject }, Body: { Html: { Data: html || `<p>${escapeHtml(text)}</p>` }, Text: { Data: text || "" } } } }
      }));
      return { delivered: true, method: "ses" };
    } catch (error) {
      console.error("SES delivery failed", error);
    }
  }

  if (process.env.ZEPTO_MAIL_URL && process.env.ZEPTO_MAIL_TOKEN) {
    const client = new SendMailClient({ url: process.env.ZEPTO_MAIL_URL, token: process.env.ZEPTO_MAIL_TOKEN });
    await client.sendMail({
      from: { address: fromEmail, name: fromName },
      to: recipients.map((address) => ({ email_address: { address, name: "" } })),
      subject,
      htmlbody: html || `<p>${escapeHtml(text)}</p>`,
      textbody: text || ""
    });
    return { delivered: true, method: "zeptomail" };
  }

  console.warn("Email skipped because no provider is configured", { subject, recipientCount: recipients.length });
  return { delivered: false };
}
