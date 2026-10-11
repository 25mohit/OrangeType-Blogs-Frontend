import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { getAllAuthors } from "@/lib/api";
import { SectionHeading } from "@/components/section-heading";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { formatPublishedDate, formatPublishedDateTime } from "@/lib/format-date";
import { Avatar } from "@/components/avatar";

export const metadata: Metadata = buildPageMetadata({
  title: "Writers — Meet the Community",
  description: "Discover the writers, developers, and productivity enthusiasts sharing their stories on OrangeType.",
  path: "/authors",
});

export default async function AuthorsPage() {
  const authors = await getAllAuthors();

  return (
    <main>
      <div className="bg-[#eef3f1] py-12 sm:py-16"><div className="page-shell"><SectionHeading eyebrow="Writers" title="Meet the people behind the ideas" description="Follow practitioners sharing what worked, what failed, and what they learned along the way." /></div></div>
      <div className="page-shell py-12 sm:py-16">
      {authors.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {authors.map((author) => {
            const meta = [
              (author.blogCount || 0) > 0 ? `${author.blogCount} ${author.blogCount === 1 ? "story" : "stories"}` : "",
              (author.followersCount || 0) > 0 ? `${author.followersCount} ${author.followersCount === 1 ? "follower" : "followers"}` : ""
            ].filter(Boolean);

            return (
              <article key={author.publicId} className="group rounded-3xl bg-stone-100 p-6 transition-colors hover:bg-orange-50/70">
                <Link href={`/u/${author.publicId}`} className="block">
                  <div className="flex items-start gap-4">
                    <Avatar src={author.avatar} name={author.name} className="h-16 w-16" fallbackClassName="bg-orange-50 text-xl text-orange-700" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="font-display text-2xl font-bold text-stone-950 transition-colors group-hover:text-orange-700">{author.name}</h2>
                        <ArrowUpRight aria-hidden="true" className="mt-1 h-4 w-4 text-stone-400" />
                      </div>
                      {author.bio && <p className="mt-2 line-clamp-2 text-sm leading-6 text-stone-600">{author.bio}</p>}
                      {meta.length > 0 && <p className="mt-4 text-xs font-medium text-stone-500">{meta.join(" · ")}</p>}
                      {author.createdAt && (
                        <p className="mt-1 text-xs text-stone-400">
                          Writing since <time dateTime={author.createdAt} title={`Writing since ${formatPublishedDateTime(author.createdAt)}`}>{formatPublishedDate(author.createdAt)}</time>
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl bg-stone-100 py-16 text-center"><p className="font-display text-2xl font-bold text-stone-900">No writers to show yet</p><p className="mt-2 text-sm text-stone-600">The first voices will appear here.</p></div>
      )}
      </div>
    </main>
  );
}
