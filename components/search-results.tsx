"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BlogMeta } from "@/components/blog-meta";
import { PostCoverImage } from "@/components/post-cover-image";
import { SectionHeading } from "@/components/section-heading";
import { searchPosts } from "@/lib/api";
import { getFallbackPostCoverImage, getPostCoverImage } from "@/lib/post-cover";
import type { BlogPost } from "@/lib/types";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightText({ text, query }: { text: string; query: string }) {
  const normalizedQuery = query.trim();
  if (!normalizedQuery) return <>{text}</>;

  const pattern = new RegExp(`(${escapeRegExp(normalizedQuery)})`, "ig");
  const parts = text.split(pattern);

  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === normalizedQuery.toLowerCase() ? (
          <mark key={`${part}-${index}`} className="rounded bg-brand/20 px-1 text-current">{part}</mark>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        )
      )}
    </>
  );
}

export function SearchResults() {
  const searchParams = useSearchParams();
  const query = String(searchParams.get("q") || "").trim();
  const [results, setResults] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(Boolean(query));

  useEffect(() => {
    let cancelled = false;

    if (!query) {
      setResults([]);
      setLoading(false);
      return () => { cancelled = true; };
    }

    setLoading(true);
    searchPosts(query, 50)
      .then((posts) => {
        if (!cancelled) setResults(posts);
      })
      .catch((error) => {
        console.error("Failed to search posts:", error);
        if (!cancelled) setResults([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [query]);

  return (
    <section>
      <div className="bg-[#f5f1eb] py-12 sm:py-16">
        <div className="page-shell">
          <SectionHeading
            eyebrow="Search"
            title={query ? `Results for “${query}”` : "Find a useful story"}
            description={query && !loading ? `${results.length} ${results.length === 1 ? "story" : "stories"} matched your search.` : "Search titles, summaries, and topics across the OrangeType archive."}
          />
        </div>
      </div>
      <div className="page-shell py-10 sm:py-14">
        {!query ? (
          <div className="rounded-3xl bg-stone-100 px-6 py-12 text-sm text-stone-600">Open search from the navigation and enter a title or keyword.</div>
        ) : loading ? (
          <div className="min-h-64 animate-pulse rounded-3xl bg-stone-100" aria-label="Searching blogs" />
        ) : results.length === 0 ? (
          <div className="rounded-3xl bg-stone-100 px-6 py-12 text-sm text-stone-600">No stories matched this search. Try a shorter or broader phrase.</div>
        ) : (
          <div className="space-y-3">
            {results.map((post) => (
              <article key={post._id} className="group grid gap-5 rounded-3xl bg-stone-100 p-4 transition-colors hover:bg-orange-50/50 sm:grid-cols-[12rem_1fr] sm:items-center">
                <Link href={`/blog/${post.slug}`} className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-stone-200">
                  <PostCoverImage
                    src={getPostCoverImage(post)}
                    fallbackSrc={getFallbackPostCoverImage()}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, 192px"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                  />
                </Link>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-orange-700">{post.category}</p>
                  <Link href={`/blog/${post.slug}`} className="mt-2 block">
                    <h3 className="font-display text-2xl font-bold leading-tight text-stone-950 transition-colors group-hover:text-orange-700"><HighlightText text={post.title} query={query} /></h3>
                  </Link>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-stone-600"><HighlightText text={post.excerpt} query={query} /></p>
                  <BlogMeta createdAt={post.createdAt} readTime={post.readTime} views={post.views} className="mt-4 text-xs" />
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
