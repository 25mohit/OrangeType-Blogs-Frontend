import animationData from "@/public/lottie/posts-flow.json";
import { Hero } from "@/components/hero";
import { LottiePlayer } from "@/components/lottie-player";
import { PostCard } from "@/components/post-card";
import { SectionHeading } from "@/components/section-heading";
import { getPosts } from "@/lib/api";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "OrangeType - Typing Practice & Blogging Platform",
  description:
    "Improve your typing speed, read expert blogs, and learn productivity systems with OrangeType. Join a growing community of writers and typists.",
  keywords: [
    "typing speed",
    "typing practice",
    "blogging platform",
    "orangetype",
    "typing improvement",
  ],
  alternates: {
    canonical: "https://blogs.orangetype.in",
  },
  openGraph: {
    title: "OrangeType - Typing Practice & Blogging Platform",
    description:
      "Learn typing faster and explore blogs on productivity, writing, and tools.",
    url: "https://blogs.orangetype.in",
    siteName: "OrangeType",
    images: [
      {
        url: "/og-image.png", // create this image
        width: 1200,
        height: 630,
      },
    ],
    type: "website",
  },
};

export default async function HomePage() {
  const posts = await getPosts();
  const recommended = posts.filter((post) => post.featured);
  const latest = [...posts].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  const mostViewed = [...posts].sort((a, b) => b.views - a.views);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "OrangeType Blogs",
            url: "https://blogs.orangetype.in",
            potentialAction: {
              "@type": "SearchAction",
              target: "https://blogs.orangetype.in/blog?q={search_term_string}",
              "query-input": "required name=search_term_string",
            },
          }),
        }}
      />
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
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange">Animated highlight</p>
            <h3 className="mt-3 font-display text-3xl font-semibold text-ink">Publishing made lively</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Lottie blocks add motion to onboarding, hero banners, and category explainers without making the site heavy.
            </p>
            <LottiePlayer animationData={animationData} className="mx-auto mt-6 h-52 max-h-64" />
          </aside>
        </div>
      </section>

      <section className="page-shell py-10">
        <SectionHeading
          eyebrow="Latest posts"
          title="Fresh posts from the OrangeType community"
          description="Highlight the newest writing from contributors covering typing drills, productivity systems, hardware, and blogging workflows."
        />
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
        <SectionHeading
          eyebrow="Most viewed"
          title="The posts readers keep coming back to"
          description="Use view counts or engagement scoring to feature posts with proven audience interest."
        />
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
    </>
  );
}
