import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Account settings — name, email, and security",
  description:
    "Update your OrangeType Blogs account: display name, email address, and password with optional verification steps. Keep your writer profile accurate so readers and the platform can reach you when needed.",
  socialDescription: "Change your name, email, or password for your OrangeType Blogs writer account.",
  path: "/account-settings",
  keywords: [
    "OrangeType Blogs account settings",
    "change email",
    "update password",
    "writer profile settings",
    "blogs.orangetype.in",
  ],
  ogImageAlt: "OrangeType Blogs account settings",
});

export default function AccountSettingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
