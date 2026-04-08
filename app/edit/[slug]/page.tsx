import type { Metadata } from "next";
import { WritePageClient } from "@/components/write-page-client";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Edit blog post",
  description: "Update your existing OrangeType blog post content, excerpt, tags, cover image, and category.",
  path: "/edit",
  keywords: ["edit blog", "update blog", "OrangeType Blogs editor"]
});

export default async function EditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <WritePageClient mode="edit" slug={slug} />;
}
