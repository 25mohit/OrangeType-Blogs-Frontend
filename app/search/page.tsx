import Link from "next/link";
import { getPostCoverImage } from "@/lib/post-cover";
import { searchPosts } from "@/lib/api";
import { SectionHeading } from "@/components/section-heading";
import type { Metadata } from "next";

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
          <mark key={`${part}-${index}`} className="rounded bg-orange/20 px-1 text-current">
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
        <div className="section-card p-6 text-sm text-slate-600">Enter a search keyword in the top search bar.</div>
      ) : results.length === 0 ? (
        <div className="section-card p-6 text-sm text-slate-600">No blogs matched your search.</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {results.map((post) => (
            <article key={post._id} className="section-card overflow-hidden">
              <div className="relative h-56">
                <img src={getPostCoverImage(post)} alt={post.title} className="h-full w-full object-cover" />
              </div>
              <div className="space-y-3 p-5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{post.category}</span>
                  <span>{post.readTime}</span>
                </div>
                <Link href={`/blog/${post.slug}`} className="block text-xl font-semibold text-ink transition hover:text-orange">
                  <HighlightText text={post.title} query={query} />
                </Link>
                <p className="text-sm leading-7 text-slate-600">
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
