import { SectionHeading } from "@/components/section-heading";
import { getPaginatedPosts } from "@/lib/api";
import type { Metadata } from "next";
import LatestPostsBlogs from "@/components/latest-posts-blogs";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Latest Posts",
  description: "Browse all latest blogs from the OrangeType community."
};

export default async function LatestPostsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; category?: string }>;
}) {
  const params = await searchParams;
  const requestedPage = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const requestedCategory = String(params.category || "").trim();
  const data = await getPaginatedPosts({
    page: requestedPage,
    limit: 9,
    category: requestedCategory || undefined,
  });

  const posts = data?.posts || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, totalPosts: posts.length, limit: 9 };
  const availableCategories = data?.availableCategories || [];

  return (
    <section className="page-shell py-12 sm:py-16">
      <SectionHeading
        eyebrow="Discover"
        title="The latest from OrangeType"
        description="Fresh stories, practical guides, and lessons from people building, designing, and learning in public."
      />

      <Suspense fallback={<div className="mt-12 min-h-[400px] animate-pulse rounded-2xl bg-slate-100" />}>
        <LatestPostsBlogs
          initialPosts={posts}
          initialPagination={pagination}
          availableCategories={availableCategories}
          initialCategory={requestedCategory}
        />
      </Suspense>
    </section>
  );
}
