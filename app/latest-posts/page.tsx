import { SectionHeading } from "@/components/section-heading";
import { getPaginatedPosts } from "@/lib/api";
import type { Metadata } from "next";
import LatestPostsBlogs from "@/components/latest-posts-blogs";
import { Suspense } from "react";
import { canonicalCategoryName } from "@/lib/categories";

export const metadata: Metadata = {
  title: "Latest Posts",
  description: "Browse the newest ideas, experiences, guides, and perspectives from across the OrangeType community."
};

export default async function LatestPostsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; category?: string; limit?: string }>;
}) {
  const params = await searchParams;
  const requestedPage = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const requestedLimit = Math.min(50, Math.max(1, Number.parseInt(params.limit || "9", 10) || 9));
  const requestedCategory = canonicalCategoryName(String(params.category || "").trim());
  const data = await getPaginatedPosts({
    page: requestedPage,
    limit: requestedLimit,
    category: requestedCategory || undefined,
  });

  const posts = data?.posts || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, totalPosts: posts.length, limit: requestedLimit };
  const availableCategories = data?.availableCategories || [];

  return (
    <section>
      <div className="bg-[#f5f1eb] py-12 sm:py-16">
        <div className="page-shell">
          <SectionHeading
            eyebrow="Latest stories"
            title="New ideas from across the community"
            description="Practical knowledge, personal experiences, considered opinions, and creative work from independent voices."
          />
        </div>
      </div>
      <div className="page-shell py-10 sm:py-14">
        <Suspense fallback={<div className="min-h-[400px] animate-pulse rounded-3xl bg-stone-100" />}>
          <LatestPostsBlogs
            initialPosts={posts}
            initialPagination={pagination}
            availableCategories={availableCategories}
            initialCategory={requestedCategory}
          />
        </Suspense>
      </div>
    </section>
  );
}
