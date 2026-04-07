import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Set a new password",
  description:
    "Complete your OrangeType Blogs password reset: choose a strong new password using the link from your email. After success you can sign in with the new credentials. If the link expired, start again from the forgot-password page.",
  socialDescription: "Choose a new password to finish resetting your OrangeType Blogs account access.",
  path: "/reset-password",
  keywords: [
    "OrangeType Blogs new password",
    "password reset confirm",
    "account security",
    "blogs.orangetype.in",
  ],
  ogImageAlt: "Set new OrangeType Blogs password",
});

export default function ResetPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
