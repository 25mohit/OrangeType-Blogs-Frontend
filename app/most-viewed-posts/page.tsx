import { PostCard } from "@/components/post-card";
import { SectionHeading } from "@/components/section-heading";
import { getPosts } from "@/lib/api";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Most Viewed Posts",
  description: "Browse the most-viewed blogs on OrangeType Blogs."
};

export default async function MostViewedPostsPage() {
  const posts = await getPosts();
  const mostViewedPosts = [...posts]
    .sort((a, b) => b.views - a.views)
    .slice(0, 60);

  return (
    <section>
      <div className="bg-[#f3eee7] py-12 sm:py-16">
        <div className="page-shell"><SectionHeading eyebrow="Most read" title="Stories readers return to" description="The writing earning sustained attention across the OrangeType community." /></div>
      </div>
      <div className="page-shell py-12 sm:py-16">
        {mostViewedPosts.length > 0 ? (
          <div className="grid gap-x-7 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
            {mostViewedPosts.map((post) => <PostCard key={post._id} post={post} />)}
          </div>
        ) : (
          <div className="rounded-3xl bg-stone-100 p-10 text-center text-sm text-stone-600">No stories to show yet.</div>
        )}
      </div>
    </section>
  );
}
