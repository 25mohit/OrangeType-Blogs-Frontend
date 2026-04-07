import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Your profile — drafts, published posts, and stats",
  description:
    "Your OrangeType Blogs writer dashboard: switch posts between draft, published, and inactive, open previews, track views, and jump to the editor. Manage everything tied to your account in one place at blogs.orangetype.in/profile.",
  socialDescription:
    "Manage drafts, published articles, inactive posts, and stats on your OrangeType Blogs profile.",
  path: "/profile",
  keywords: [
    "OrangeType Blogs profile",
    "writer dashboard",
    "manage blog posts",
    "drafts and published",
    "blog stats",
    "typing writer account",
    "blogs.orangetype.in",
  ],
  ogImageAlt: "OrangeType Blogs writer profile dashboard",
});

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return children;
}
