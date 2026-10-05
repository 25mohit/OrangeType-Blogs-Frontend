import { getAllAuthors, getPosts } from "@/lib/api";
import { SectionHeading } from "@/components/section-heading";
import Link from "next/link";
import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Sitemap — Discover OrangeType",
  description: "Navigate the complete index of articles, authors, and architectural topics on OrangeType Blogs."
};

export default async function SitemapPage() {
  const [posts, authors] = await Promise.all([getPosts(), getAllAuthors()]);

  // Extract unique categories
  const categories = Array.from(new Set(posts.map(p => p.category).filter(Boolean)));

  // Static Navigation Map
  const navigationLinks = [
    { label: "Home Feed", href: "/" },
    { label: "Latest Blogs", href: "/latest-posts" },
    { label: "Most Viewed", href: "/most-viewed-posts" },
    { label: "Meet Authors", href: "/authors" },
    { label: "Write a Story", href: "/write" },
    { label: "Notifications", href: "/notifications" },
    { label: "Profile & Settings", href: "/account-settings" },
    { label: "Terms of Use", href: "/terms" },
    { label: "Privacy Safeguards", href: "/privacy-policy" }
  ];

  return (
    <section className="bg-[#f7f5f2] py-12 sm:py-20">
      <div className="page-shell">
      <SectionHeading
        eyebrow="Directory"
        title="Platform Sitemap"
        description="Access a complete overview map containing deep resources, technical subjects, and active creators."
      />

      <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        
        {/* Core Architecture */}
        <div className="static-card flex flex-col bg-[#fff1e6] p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600 mb-4">Platform Map</p>
          <div className="flex flex-col gap-3">
            {navigationLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className="group flex items-center gap-2 text-slate-600 hover:text-brand font-medium transition-colors text-sm"
              >
                <span className="h-1 w-1 rounded-full bg-slate-300 group-hover:bg-brand transition-colors" />
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Deep Categorization */}
        <div className="static-card flex flex-col bg-[#edf7f2] p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600 mb-4">Writing Subjects</p>
          {categories.length > 0 ? (
            <div className="flex flex-col gap-3">
              {categories.map((cat) => (
                <Link 
                  key={cat} 
                  href={`/latest-posts`} // Link to the paginated latest posts where they can filter
                  className="group flex items-center gap-2 text-slate-600 hover:text-brand font-medium transition-colors text-sm"
                >
                  <span className="h-1 w-1 rounded-full bg-slate-300 group-hover:bg-brand transition-colors" />
                  {cat}
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-xs italic text-slate-400">No designated subject categories indexed yet.</p>
          )}
        </div>

        {/* Content Creators */}
        <div className="static-card flex flex-col bg-[#f1efff] p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600 mb-4">Active Creators</p>
          {authors.length > 0 ? (
            <div className="flex flex-col gap-3">
              {authors.slice(0, 12).map((author) => (
                <Link 
                  key={author.publicId} 
                  href={`/u/${author.publicId}`}
                  className="group flex items-center gap-3 text-slate-600 hover:text-brand font-medium transition-colors text-sm"
                >
                  {author.avatar ? (
                    <Image src={author.avatar} alt={author.name} width={20} height={20} className="h-5 w-5 rounded-md object-cover" />
                  ) : (
                    <div className="h-5 w-5 rounded-md bg-slate-100 flex items-center justify-center text-[8px] font-bold text-slate-500">
                      {author.name.slice(0, 1)}
                    </div>
                  )}
                  {author.name}
                </Link>
              ))}
              {authors.length > 12 && (
                <Link href="/authors" className="text-xs font-semibold text-slate-400 hover:text-brand transition-colors mt-2">
                  View all writers (+{authors.length - 12})
                </Link>
              )}
            </div>
          ) : (
            <p className="text-xs italic text-slate-400">No active publishers mapped.</p>
          )}
        </div>
      </div>

      {/* Published Works Index */}
      <div className="static-card p-6 sm:p-10 mt-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600 mb-6">Indexed Articles</p>
        {posts.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {posts.slice(0, 30).map((post) => (
              <Link 
                key={post._id} 
                href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between rounded-xl bg-[#f7f5f2] p-4 transition-colors duration-300 hover:bg-[#fff1e6]"
              >
                <div>
                  <p className="text-xs font-bold text-orange-600 mb-1">{post.category || "Uncategorized"}</p>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-brand line-clamp-2 leading-snug">
                    {post.title}
                  </h3>
                </div>
                <div className="mt-3 flex items-center gap-2 pt-2">
                  <span className="text-[10px] text-slate-400 font-medium">By {post.author.name}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No articles are currently listed.</p>
        )}
        {posts.length > 30 && (
          <div className="mt-6 text-center">
            <Link 
              href="/latest-posts" 
              className="inline-flex items-center justify-center px-5 py-2 rounded-full bg-slate-900 hover:bg-brand text-xs font-semibold text-white transition-colors"
            >
              Browse Remaining Archives (+{posts.length - 30})
            </Link>
          </div>
        )}
      </div>
      </div>
    </section>
  );
}
