import { SectionHeading } from "@/components/section-heading";
import { getPaginatedPosts } from "@/lib/api";
import type { Metadata } from "next";
import LatestPostsBlogs from "@/components/latest-posts-blogs";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Latest Posts",
  description: "Browse the newest ideas, experiences, guides, and perspectives from across the OrangeType community."
};

export default async function LatestPostsPage() {
  const data = await getPaginatedPosts({
    page: 1,
    limit: 9,
  });

  const posts = data?.posts || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, totalPosts: posts.length, limit: 9 };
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
          />
        </Suspense>
      </div>
    </section>
  );
}
