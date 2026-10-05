import Image from "next/image";
import Link from "next/link";
import { ArrowRight, UserRound } from "lucide-react";
import type { TopWriter } from "@/lib/types";
import { formatPublishedDate } from "@/lib/format-date";

export function TopWriters({ writers }: { writers: TopWriter[] }) {
  if (writers.length === 0) return null;

  return (
    <section aria-labelledby="writers-heading" className="bg-[#eef3f1] py-14 sm:py-20">
      <div className="page-shell">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-orange-700">People worth following</p>
            <h2 id="writers-heading" className="mt-2 font-display text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">Meet the writers behind the ideas</h2>
          </div>
          <Link href="/authors" className="inline-flex items-center gap-2 text-sm font-semibold text-stone-700 hover:text-orange-700">Browse all writers <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {writers.slice(0, 4).map((writer) => (
            <article key={writer.publicId} className="bg-white p-6">
              <Link href={`/u/${writer.publicId}`} className="group block">
                {writer.avatar ? (
                  <Image src={writer.avatar} alt="" width={56} height={56} className="h-14 w-14 rounded-full object-cover" />
                ) : (
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-orange-700"><UserRound aria-hidden="true" className="h-6 w-6" /></span>
                )}
                <h3 className="mt-5 text-base font-bold text-stone-900 transition-colors group-hover:text-orange-700">{writer.name}</h3>
                {writer.bio && <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-stone-600">{writer.bio}</p>}
                <p className="mt-4 text-xs font-medium text-stone-500">{writer.blogCount} {writer.blogCount === 1 ? "story" : "stories"}</p>
                {writer.createdAt && (
                  <p className="mt-1 text-xs text-stone-400">
                    Writing since <time dateTime={writer.createdAt}>{formatPublishedDate(writer.createdAt)}</time>
                  </p>
                )}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
