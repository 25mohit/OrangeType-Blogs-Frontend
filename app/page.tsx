import animationData from "@/public/lottie/posts-flow.json";
import Link from "next/link";
import { Hero } from "@/components/hero";
import { LottiePlayer } from "@/components/lottie-player";
import { PostCard } from "@/components/post-card";
import { SectionHeading } from "@/components/section-heading";
import { getPosts } from "@/lib/api";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { HomePageSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import { isProductionSeo } from "@/lib/seo-environment";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = buildPageMetadata({
  absoluteDocumentTitle: true,
  title: "OrangeType - Typing Practice & Blogging Platform",
  description:
    "Improve your typing speed, read expert blogs, and learn productivity systems with OrangeType. Join a growing community of writers and typists publishing on OrangeType Blogs.",
  socialDescription:
    "Learn typing faster and explore blogs on productivity, writing, software, keyboards, and tools.",
  path: "/",
  keywords: [
    "typing speed",
    "typing practice",
    "blogging platform",
    "OrangeType",
    "OrangeType Blogs",
    "typing improvement",
    "software blog",
    "productivity writing",
    "blogs.orangetype.in",
  ],
  ogImageAlt: "OrangeType — typing practice and blogging",
});

export default async function HomePage() {
  const siteUrl = getSiteUrl();
  const posts = await getPosts();
  const recommended = posts.filter((post) => post.featured);
  const latest = [...posts].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6);
  const mostViewed = [...posts].sort((a, b) => b.views - a.views).slice(0, 6);

  return (
    <>
      {isProductionSeo() && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "OrangeType Blogs",
              url: siteUrl,
              description:
                "Typing practice, software, and productivity articles from the OrangeType community.",
              potentialAction: {
                "@type": "SearchAction",
                target: `${siteUrl}/blog?q={search_term_string}`,
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
      )}
      <Hero />

      <section className="page-shell py-10">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <SectionHeading
              eyebrow="Recommended posts"
              title="Curated ideas for writers and typists"
              description="Feature stories, how-to articles, and setup advice to help users learn faster and publish better."
            />
            {recommended.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2">
                {recommended.map((post) => (
                  <PostCard key={post._id} post={post} />
                ))}
              </div>
            ) : (
              <div className="section-card p-6 text-sm text-slate-600">No blogs to show.</div>
            )}
          </div>
          <aside className="section-card self-start p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange">Smart Experience</p>
            <h3 className="mt-3 font-display text-3xl font-semibold text-ink">Make every post feel dynamic</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">Enhance your blog with lightweight animations that guide users, highlight content, and improve engagement—without slowing down your platform.</p>
            <LottiePlayer animationData={animationData} className="mx-auto mt-6 h-52 max-h-64" />
          </aside>
        </div>
      </section>

      <section className="page-shell py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <SectionHeading
            eyebrow="Latest posts"
            title="Fresh posts from the OrangeType community"
            description="Highlight the newest writing from contributors covering typing drills, productivity systems, hardware, and blogging workflows."
          />
          <Link
            href="/latest-posts"
            className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-orange hover:text-orange"
          >
            View all
          </Link>
        </div>
        {latest.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {latest.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        ) : (
          <div className="section-card p-6 text-sm text-slate-600">No blogs to show.</div>
        )}
      </section>

      <section className="page-shell py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <SectionHeading
            eyebrow="Most viewed"
            title="The posts readers keep coming back to"
            description="Use view counts or engagement scoring to feature posts with proven audience interest."
          />
          <Link
            href="/most-viewed-posts"
            className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-orange hover:text-orange"
          >
            View all
          </Link>
        </div>
        {mostViewed.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {mostViewed.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        ) : (
          <div className="section-card p-6 text-sm text-slate-600">No blogs to show.</div>
        )}
      </section>
      <HomePageSrOnlySupplement />
    </>
  );
}
