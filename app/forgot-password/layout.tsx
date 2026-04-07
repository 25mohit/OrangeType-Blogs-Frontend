import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Forgot password — request a reset link",
  description:
    "Forgot your OrangeType Blogs password? Enter the email on your account to receive a secure reset link. The link expires after use; request again if needed. For account security we never show whether an email exists in the system.",
  socialDescription: "Request a secure password reset email for your OrangeType Blogs writer account.",
  path: "/forgot-password",
  keywords: [
    "OrangeType Blogs password reset",
    "forgot password",
    "reset email",
    "writer account recovery",
    "blogs.orangetype.in",
  ],
  ogImageAlt: "Reset OrangeType Blogs password",
});

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
