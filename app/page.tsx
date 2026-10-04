import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/hero";
import { HomeStoryCard } from "@/components/home-story-card";
import { Newsletter } from "@/components/newsletter";
import { TopWriters } from "@/components/top-writers";
import { TrendingPosts } from "@/components/trending-posts";
import { HomePageSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import { getPaginatedPosts, getTopWriters } from "@/lib/api";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  absoluteDocumentTitle: true,
  title: "OrangeType — Practical stories about technology and craft",
  description: "Read and publish useful stories about software, design, productivity, and the craft behind great work.",
  path: "/",
});

export default async function HomePage() {
  const [blogData, topWriters] = await Promise.all([
    getPaginatedPosts({ page: 1, limit: 50 }),
    getTopWriters(),
  ]);

  const posts = blogData?.posts ?? [];
  const latest = [...posts].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  const leadPost = posts.find((post) => post.featured) ?? latest[0];
  const trending = [...posts]
    .filter((post) => post._id !== leadPost?._id)
    .sort((a, b) => b.views - a.views)
    .slice(0, 3);
  const latestStories = latest.filter((post) => post._id !== leadPost?._id).slice(0, 6);
  const categories = (blogData?.availableCategories ?? []).slice(0, 8);

  return (
    <div className="bg-white text-stone-950">
      <Hero
        leadPost={leadPost}
        storyCount={blogData?.pagination.totalPosts ?? posts.length}
        writerCount={topWriters.length}
      />

      {categories.length > 0 && (
        <nav aria-label="Browse stories by topic" className="border-b border-stone-200 bg-[#fcfbf9]">
          <div className="page-shell flex items-center gap-3 overflow-x-auto py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">Explore topics</span>
            <span aria-hidden="true" className="h-5 w-px shrink-0 bg-stone-300" />
            {categories.map((category) => (
              <Link
                key={category}
                href={`/latest-posts?category=${encodeURIComponent(category)}`}
                className="shrink-0 rounded-full border border-stone-300 bg-white px-3.5 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-orange-300 hover:bg-orange-50 hover:text-orange-800"
              >
                {category}
              </Link>
            ))}
          </div>
        </nav>
      )}

      <TrendingPosts posts={trending} />

      <section aria-labelledby="latest-heading" className="bg-white py-14 sm:py-20">
        <div className="page-shell">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-orange-700">Fresh from the community</p>
              <h2 id="latest-heading" className="mt-2 font-display text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">Latest stories</h2>
              <p className="mt-3 max-w-2xl text-base leading-7 text-stone-600">New perspectives, lessons, and guides from people doing the work.</p>
            </div>
            <Link href="/latest-posts" className="inline-flex items-center gap-2 text-sm font-semibold text-stone-700 hover:text-orange-700">
              See all stories <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>

          {latestStories.length > 0 ? (
            <div className="mt-10 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {latestStories.map((post) => <HomeStoryCard key={post._id} post={post} />)}
            </div>
          ) : (
            <div className="mt-10 rounded-xl border border-dashed border-stone-300 bg-stone-50 px-6 py-12 text-center">
              <p className="font-semibold text-stone-900">No more stories yet</p>
              <p className="mt-1 text-sm text-stone-600">Check back soon or share something useful with the community.</p>
            </div>
          )}
        </div>
      </section>

      <TopWriters writers={topWriters} />
      <Newsletter />
      <HomePageSrOnlySupplement />
    </div>
  );
}
