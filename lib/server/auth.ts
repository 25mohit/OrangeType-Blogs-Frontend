import crypto from "crypto";
import jwt from "jsonwebtoken";
import { User } from "@/lib/server/models";
import { ApiError, isApiError } from "@/lib/server/security";

export const APP_SESSION_COOKIE = "orangetype_session";

function jwtSecret() {
  const secret = process.env.APP_JWT_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("APP_JWT_SECRET or NEXTAUTH_SECRET is not configured");
  return secret;
}

export function createAppToken(userId: unknown) {
  return jwt.sign({ id: String(userId) }, jwtSecret(), { expiresIn: "7d" });
}

export async function authenticatedUser(request: Request) {
  const authorization = request.headers.get("authorization");
  const bearerToken = authorization?.startsWith("Bearer ") ? authorization.slice(7) : "";
  const cookieHeader = request.headers.get("cookie") || "";
  const cookieToken = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${APP_SESSION_COOKIE}=`))
    ?.slice(APP_SESSION_COOKIE.length + 1);
  const token = bearerToken && bearerToken !== "cookie" ? bearerToken : cookieToken || "";
  if (!token) throw new ApiError(401, "Not authorized");

  try {
    const decoded = jwt.verify(token, jwtSecret()) as { id?: string };
    const user = await User.findById(decoded.id).select(
      "-password -resetPasswordToken -resetPasswordExpiresAt -passwordChangeOtp -passwordChangeOtpExpiresAt -pendingPasswordHash"
    );
    if (!user) throw new ApiError(401, "User not found");
    return user;
  } catch (error) {
    if (isApiError(error)) throw error;
    throw new ApiError(401, "Invalid token");
  }
}

export function generatePublicId() {
  const targetLength = 7 + Math.floor(Math.random() * 4);
  return crypto.randomBytes(8).toString("base64url").replace(/[^a-zA-Z0-9]/g, "").slice(0, targetLength);
}

export async function createUniquePublicId() {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const publicId = generatePublicId();
    if (!(await User.exists({ publicId }))) return publicId;
  }
  throw new Error("Unable to generate unique public profile id");
}

export async function ensureUserPublicId(user: any) {
  if (!user || user.publicId) return user?.publicId ?? null;
  user.publicId = await createUniquePublicId();
  await user.save();
  return user.publicId;
}
