import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return buildPageMetadata({
    title: "Draft preview",
    description:
      "Private preview of an unpublished OrangeType Blogs draft for the signed-in author. Publish the post to make it public and eligible for search indexing; this preview URL should not be shared as a canonical article link.",
    socialDescription: "Author-only draft preview on OrangeType Blogs (not indexed).",
    path: `/preview/${slug}`,
    keywords: ["OrangeType Blogs", "draft preview", "unpublished blog"],
    robots: { index: false, follow: false },
    ogImageAlt: "OrangeType Blogs draft preview",
  });
}

export default function PreviewSlugLayout({ children }: { children: React.ReactNode }) {
  return children;
}
