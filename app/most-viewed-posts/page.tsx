import { PostCard } from "@/components/post-card";
import { SectionHeading } from "@/components/section-heading";
import { getPosts } from "@/lib/api";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Most Viewed Posts",
  description: "Browse all most-viewed blogs on OrangeType Blogs."
};

export default async function MostViewedPostsPage() {
  const posts = await getPosts();
  const mostViewedPosts = [...posts].sort((a, b) => b.views - a.views);

  return (
    <section className="page-shell py-12 sm:py-16">
      <SectionHeading
        eyebrow="Popular"
        title="Stories readers return to"
        description="The most-read writing from across the OrangeType community."
      />
      {mostViewedPosts.length > 0 ? (
        <div className="mt-10 grid gap-x-7 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
          {mostViewedPosts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      ) : (
        <div className="section-card p-6 text-sm text-slate-600">No blogs to show.</div>
      )}
    </section>
  );
}
