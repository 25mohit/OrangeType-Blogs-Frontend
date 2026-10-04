import { Hero } from "@/components/hero";
import { PostCard } from "@/components/post-card";
import { SectionHeading } from "@/components/section-heading";
import { TopWriters } from "@/components/top-writers";
import { TrendingPosts } from "@/components/trending-posts";
import { Newsletter } from "@/components/newsletter";
import { getPaginatedPosts, getTopWriters } from "@/lib/api";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { HomePageSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import Link from "next/link";

export const metadata: Metadata = buildPageMetadata({
  absoluteDocumentTitle: true,
  title: "OrangeType — Premium Blogging for Tech & Productivity",
  description: "Modern publishing platform for writers and typists. Share technology stories, practical tutorials, and productivity guides.",
  path: "/",
});

export default async function HomePage() {
  const [blogData, topWriters] = await Promise.all([
    getPaginatedPosts({ page: 1, limit: 50 }),
    getTopWriters()
  ]);
  const posts = blogData?.posts ?? [];
  const featured = posts.filter((post) => post.featured).slice(0, 3);
  const trending = [...posts].sort((a, b) => b.views - a.views).slice(0, 6);
  const latest = [...posts].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 9);

  return (
    <div className="bg-slate-50/50">
      <Hero />
      
      <TrendingPosts posts={trending} />

      <TopWriters writers={topWriters} />

      {/* Featured Section */}
      {featured.length > 0 && (
        <section className="page-shell py-12 sm:py-24">
          <SectionHeading
            eyebrow="Featured Stories"
            title="Handpicked for you"
            description="Our editors' favorite picks from the week."
          />
          <div className="mt-8 sm:mt-12 grid gap-10 lg:grid-cols-3">
            {featured.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* Main Feed */}
      <section className="page-shell py-12 sm:py-24 border-t border-slate-100">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-16">
          <SectionHeading
            eyebrow="Latest from the community"
            title="Explore fresh perspectives"
            description="Discover new articles on software, typing, and digital craftsmanship."
          />
          <Link
            href="/latest-posts"
            className="inline-flex items-center gap-2 text-sm font-bold text-orange-600 hover:text-orange-500 transition-colors uppercase tracking-widest"
          >
            See all posts
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>

        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {latest.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      </section>

      <Newsletter />

      <HomePageSrOnlySupplement />
    </div>
  );
}
