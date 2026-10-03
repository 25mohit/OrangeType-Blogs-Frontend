import crypto from "crypto";
import sanitizeHtml from "sanitize-html";
import { RateLimit } from "@/lib/server/models";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

export function isApiError(error: unknown): error is ApiError {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { status?: unknown; message?: unknown };
  const status = Number(candidate.status);
  return Number.isInteger(status) && status >= 400 && status <= 599 && typeof candidate.message === "string";
}

export function normalizeEmail(value: unknown) {
  return String(value ?? "").trim().toLowerCase();
}

export function validatePassword(password: unknown) {
  const value = String(password ?? "");
  if (value.length < 8 || value.length > 128) {
    throw new ApiError(400, "Password must be between 8 and 128 characters");
  }
  return value;
}

export function slugify(value: unknown) {
  return String(value ?? "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function sanitizeBlogHtml(value: unknown) {
  return sanitizeHtml(String(value ?? ""), {
    allowedTags: [
      "p", "br", "h1", "h2", "h3", "h4", "h5", "h6", "strong", "em", "u", "s",
      "blockquote", "pre", "code", "ul", "ol", "li", "a", "img", "span", "div", "sub", "sup"
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      "*": ["class"]
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https"] },
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }, true)
    }
  }).trim();
}

export function cleanText(value: unknown, maxLength: number) {
  return String(value ?? "").replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLength);
}

export function safeHttpUrl(value: unknown, allowEmpty = true) {
  const input = String(value ?? "").trim();
  if (!input && allowEmpty) return "";
  try {
    const url = new URL(input);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("invalid protocol");
    return url.toString();
  } catch {
    throw new ApiError(400, "Please provide a valid HTTP or HTTPS URL");
  }
}

export function requestIdentity(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

export async function enforceRateLimit(scope: string, identity: string, limit: number, windowMs: number) {
  const digest = crypto.createHash("sha256").update(`${scope}:${identity}`).digest("hex");
  const now = new Date();
  const expiresAt = new Date(Date.now() + windowMs);
  const record = await RateLimit.findOneAndUpdate(
    { key: digest },
    [
      {
        $set: {
          key: digest,
          count: {
            $cond: [{ $lte: [{ $ifNull: ["$expiresAt", new Date(0)] }, now] }, 1, { $add: [{ $ifNull: ["$count", 0] }, 1] }]
          },
          expiresAt: {
            $cond: [{ $lte: [{ $ifNull: ["$expiresAt", new Date(0)] }, now] }, expiresAt, "$expiresAt"]
          }
        }
      }
    ],
    { upsert: true, new: true }
  );

  if (record.count > limit) throw new ApiError(429, "Too many requests. Please try again later.");
}

export function escapeXml(value: unknown) {
  return String(value ?? "").replace(/[<>&'\"]/g, (character) => ({
    "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", "\"": "&quot;"
  })[character] ?? character);
}
