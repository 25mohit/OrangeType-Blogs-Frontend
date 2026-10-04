import Link from "next/link";
import { getPostCoverImage } from "@/lib/post-cover";
import { searchPosts } from "@/lib/api";
import { SectionHeading } from "@/components/section-heading";
import type { Metadata } from "next";
import { BlogMeta } from "@/components/blog-meta";
import Image from "next/image";

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightText({ text, query }: { text: string; query: string }) {
  const normalizedQuery = query.trim();

  if (!normalizedQuery) {
    return <>{text}</>;
  }

  const pattern = new RegExp(`(${escapeRegExp(normalizedQuery)})`, "ig");
  const parts = text.split(pattern);

  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === normalizedQuery.toLowerCase() ? (
          <mark key={`${part}-${index}`} className="rounded bg-brand/20 px-1 text-current">
            {part}
          </mark>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        )
      )}
    </>
  );
}

export const metadata: Metadata = {
  title: "Search Blogs",
  description: "Search blogs by title and excerpt on OrangeType Blogs."
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = String(params.q || "").trim();
  const results = query ? await searchPosts(query, 50) : [];

  return (
    <section className="page-shell py-10">
      <SectionHeading
        eyebrow="Search"
        title={query ? `Results for "${query}"` : "Search blogs"}
        description="Find relevant posts by title and excerpt. Matching words are highlighted."
      />

      {!query ? (
        <div className="mt-12 section-card p-6 text-sm text-slate-600">Enter a search keyword in the top search bar.</div>
      ) : results.length === 0 ? (
        <div className="mt-12 section-card p-6 text-sm text-slate-600">No blogs matched your search.</div>
      ) : (
        <div className="mt-8 sm:mt-12 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {results.map((post) => (
            <article key={post._id} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-xl">
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={getPostCoverImage(post)} 
                  alt={post.title} 
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" 
                />
                <div className="absolute top-4 left-4">
                  <span className="inline-flex items-center rounded-full bg-white/90 backdrop-blur-md px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-900 shadow-sm">
                    {post.category}
                  </span>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <BlogMeta createdAt={post.createdAt} readTime={post.readTime} views={post.views} className="text-xs" />
                <Link href={`/blog/${post.slug}`} className="mt-4 block">
                  <h3 className="font-display text-2xl font-bold leading-tight text-slate-900 transition-colors group-hover:text-orange-600">
                    <HighlightText text={post.title} query={query} />
                  </h3>
                </Link>
                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
                  <HighlightText text={post.excerpt} query={query} />
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
