import type { Metadata } from "next";
import { WritePageClient } from "@/components/write-page-client";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Write a new blog post",
  description:
    "Use the OrangeType Blogs editor to draft and publish articles: rich HTML content, categories, tags, cover images, and instant preview before going live.",
  socialDescription:
    "Draft and publish typing, software, and productivity articles with categories, tags, and cover images on OrangeType Blogs.",
  path: "/write",
  keywords: [
    "write blog post",
    "publish article",
    "blog editor",
    "OrangeType Blogs",
    "typing blog",
    "content publishing",
    "HTML blog editor",
    "draft blog",
  ],
  ogImageAlt: "OrangeType Blogs — write and publish",
});

export default function WritePage() {
  return <WritePageClient />;
}
