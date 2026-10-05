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
  const outro = escapeHtml(options.outro || "You are receiving this because this update relates to your OrangeType account.");
  const secondary = escapeHtml(options.secondary || "");
  const currentYear = new Date().getFullYear();

  return `<!doctype html>
<html lang="en">
  <head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <meta name="supported-color-schemes" content="light" />
    <title>${title}</title>
  </head>
  <body style="margin:0;padding:0;background:#f5f1eb;font-family:Arial,'Helvetica Neue',Helvetica,sans-serif;color:#1c1917;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${preheader}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f5f1eb;margin:0;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#ffffff;border:1px solid #eadfd2;border-radius:22px;overflow:hidden;box-shadow:0 18px 50px rgba(28,25,23,0.08);">
            <tr>
              <td style="padding:0;background:linear-gradient(135deg,#ff6a00 0%,#f04a22 46%,#b9365b 100%);">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  <tr>
                    <td style="padding:26px 30px 48px;">
                      <p style="margin:0;color:#fff3e8;font-size:12px;line-height:18px;font-weight:800;letter-spacing:2.2px;text-transform:uppercase;">${eyebrow}</p>
                      <h1 style="margin:18px 0 0;color:#ffffff;font-family:Georgia,'Times New Roman',serif;font-size:38px;line-height:42px;font-weight:800;letter-spacing:-1px;">${title}</h1>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:0 30px 30px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:-28px;background:#fffaf5;border:1px solid #f1dfc9;border-radius:18px;">
                  <tr>
                    <td style="padding:28px;">
                      <p style="margin:0 0 16px;color:#292524;font-size:16px;line-height:25px;">Hi <strong>${greeting}</strong>,</p>
                      ${intro ? `<p style="margin:0;color:#57534e;font-size:16px;line-height:26px;">${intro}</p>` : ""}
                      ${value ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:22px;background:#ffffff;border:1px solid #f1e6da;border-radius:14px;"><tr><td style="padding:16px 18px;"><p style="margin:0 0 6px;color:#c2410c;font-size:11px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;">${label}</p><p style="margin:0;color:#1c1917;font-size:16px;line-height:24px;font-weight:700;">${value}</p></td></tr></table>` : ""}
                      ${secondary ? `<p style="margin:18px 0 0;color:#78716c;font-size:14px;line-height:22px;">${secondary}</p>` : ""}
                      ${ctaUrl ? `<table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:26px;"><tr><td style="border-radius:999px;background:#0f172a;"><a href="${ctaUrl}" style="display:inline-block;padding:14px 22px;color:#ffffff;font-size:14px;font-weight:800;line-height:18px;text-decoration:none;border-radius:999px;">${ctaLabel}</a></td></tr></table>` : ""}
                      ${ctaUrl ? `<p style="margin:18px 0 0;color:#a8a29e;font-size:12px;line-height:18px;word-break:break-all;">If the button does not work, copy and paste this link:<br /><a href="${ctaUrl}" style="color:#c2410c;text-decoration:none;">${ctaUrl}</a></p>` : ""}
                    </td>
                  </tr>
                </table>
                <p style="margin:22px 0 0;color:#78716c;font-size:13px;line-height:21px;text-align:center;">${outro}</p>
                <p style="margin:10px 0 0;color:#a8a29e;font-size:12px;line-height:18px;text-align:center;">&copy; ${currentYear} OrangeType Blogs</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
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
