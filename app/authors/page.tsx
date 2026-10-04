import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, UserRound } from "lucide-react";
import type { Metadata } from "next";
import { getAllAuthors } from "@/lib/api";
import { SectionHeading } from "@/components/section-heading";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Writers — Meet the Community",
  description: "Discover the writers, developers, and productivity enthusiasts sharing their stories on OrangeType.",
  path: "/authors",
});

export default async function AuthorsPage() {
  const authors = await getAllAuthors();

  return (
    <main className="page-shell py-12 sm:py-16">
      <SectionHeading eyebrow="Writers" title="Meet the people behind the ideas" description="Follow practitioners sharing what worked, what failed, and what they learned along the way." />

      {authors.length ? (
        <div className="mt-10 grid border-t border-stone-300 sm:grid-cols-2 lg:grid-cols-3">
          {authors.map((author) => (
            <article key={author.publicId} className="group border-b border-stone-300 py-7 sm:border-r sm:px-6 sm:[&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(3n)]:border-r-0">
              <Link href={`/u/${author.publicId}`} className="block">
                <div className="flex items-start gap-4">
                  {author.avatar ? (
                    <Image src={author.avatar} alt="" width={64} height={64} className="h-16 w-16 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-700"><UserRound aria-hidden="true" className="h-6 w-6" /></span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-display text-2xl font-bold text-stone-950 transition-colors group-hover:text-orange-700">{author.name}</h2>
                      <ArrowUpRight aria-hidden="true" className="mt-1 h-4 w-4 text-stone-400" />
                    </div>
                    {author.bio && <p className="mt-2 line-clamp-2 text-sm leading-6 text-stone-600">{author.bio}</p>}
                    <p className="mt-4 text-xs font-medium text-stone-500">{author.blogCount || 0} {(author.blogCount || 0) === 1 ? "story" : "stories"} · {author.followersCount || 0} followers</p>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-10 border-y border-stone-300 py-16 text-center"><p className="font-display text-2xl font-bold text-stone-900">No writers to show yet</p><p className="mt-2 text-sm text-stone-600">The first voices will appear here.</p></div>
      )}
    </main>
  );
}
