import { PostCard } from "@/components/post-card";
import { SectionHeading } from "@/components/section-heading";
import { getPosts } from "@/lib/api";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Latest Posts",
  description: "Browse all latest blogs from the OrangeType community."
};

export default async function LatestPostsPage() {
  const posts = await getPosts();
  const latestPosts = [...posts].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  return (
    <section className="page-shell py-10">
      <SectionHeading
        eyebrow="Latest posts"
        title="All latest blogs"
        description="Newest writing from contributors across typing, software, productivity, and computer workflows."
      />
      {latestPosts.length > 0 ? (
        <div className="mt-8 sm:mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {latestPosts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      ) : (
        <div className="section-card p-6 text-sm text-slate-600">No blogs to show.</div>
      )}
    </section>
  );
}
