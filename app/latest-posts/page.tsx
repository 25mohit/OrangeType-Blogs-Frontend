import { SectionHeading } from "@/components/section-heading";
import { getPaginatedPosts } from "@/lib/api";
import type { Metadata } from "next";
import LatestPostsBlogs from "@/components/latest-posts-blogs";

export const metadata: Metadata = {
  title: "Latest Posts",
  description: "Browse all latest blogs from the OrangeType community."
};

export default async function LatestPostsPage() {
  const data = await getPaginatedPosts({ page: 1, limit: 9 });
  
  const posts = data?.posts || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, totalPosts: posts.length, limit: 9 };
  const availableCategories = data?.availableCategories || [];

  return (
    <section className="page-shell py-10">
      <SectionHeading
        eyebrow="Latest posts"
        title="All latest blogs"
        description="Newest writing from contributors across typing, software, productivity, and computer workflows."
      />
      
      <LatestPostsBlogs 
        initialPosts={posts}
        initialPagination={pagination}
        availableCategories={availableCategories}
      />
    </section>
  );
}
