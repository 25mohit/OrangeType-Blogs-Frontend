import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, Clock3 } from "lucide-react";
import type { BlogPost } from "@/lib/types";
import { formatPublishedDate } from "@/lib/format-date";
import { getFallbackPostCoverImage, getPostCoverImage } from "@/lib/post-cover";
import { PostCoverImage } from "@/components/post-cover-image";
import { Avatar } from "@/components/avatar";

type HeroProps = {
  leadPost?: BlogPost;
  storyCount: number;
  writerCount: number;
};

export function Hero({ leadPost, storyCount, writerCount }: HeroProps) {
  return (
    <section className="bg-[#fcfbf9]">
      <div className="page-shell py-12 sm:py-16 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
          <div>
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-orange-700">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              Ideas from curious people everywhere
            </div>

            <h1 className="mt-5 max-w-2xl font-display text-[2.75rem] font-bold leading-[1.03] tracking-[-0.035em] text-stone-950 sm:text-6xl lg:text-[4.25rem]">
              Ideas worth reading. Stories worth sharing.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-stone-600 sm:text-lg sm:leading-8">
              OrangeType is an open publishing community for practical knowledge, personal experiences, and fresh perspectives across technology, business, creativity, culture, learning, and everyday life.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/latest-posts" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-700">
                Explore stories <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link href="/register" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition-colors hover:border-stone-400 hover:bg-stone-50">
                Start writing
              </Link>
            </div>

            {(storyCount > 0 || writerCount > 0) && (
              <div className="mt-9 flex flex-wrap gap-x-7 gap-y-2 text-sm text-stone-500">
                {storyCount > 0 && <span><strong className="font-semibold text-stone-900">{storyCount.toLocaleString()}</strong> stories to explore</span>}
                {writerCount > 0 && <span><strong className="font-semibold text-stone-900">{writerCount.toLocaleString()}</strong> featured writers</span>}
              </div>
            )}
          </div>

          {leadPost ? (
            <article className="group overflow-hidden rounded-2xl bg-white shadow-[0_10px_35px_rgba(28,25,23,0.07)]">
              <Link href={`/blog/${leadPost.slug}`} className="relative block aspect-[16/9] overflow-hidden">
                <PostCoverImage src={getPostCoverImage(leadPost)} fallbackSrc={getFallbackPostCoverImage()} alt="" fill priority sizes="(min-width: 1024px) 58vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
                <span className="absolute left-5 top-5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-stone-900 shadow-sm backdrop-blur">Editor&apos;s pick</span>
              </Link>
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2"><p className="text-sm font-semibold text-orange-700">{leadPost.category}</p>{leadPost.aiGenerated && <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-violet-800">AI-assisted</span>}</div>
                <Link href={`/blog/${leadPost.slug}`}>
                  <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-stone-950 transition-colors group-hover:text-orange-700 sm:text-4xl">{leadPost.title}</h2>
                </Link>
                <p className="mt-3 line-clamp-2 max-w-2xl text-base leading-7 text-stone-600">{leadPost.excerpt}</p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-2">
                  <Link href={`/u/${leadPost.author.publicId}`} className="flex items-center gap-3 font-semibold text-stone-800 hover:text-orange-700">
                    <Avatar src={leadPost.author.avatar} name={leadPost.author.name} className="h-9 w-9 border border-orange-200 bg-orange-50" fallbackClassName="bg-orange-50 text-sm text-orange-700" />
                    <span className="text-sm">{leadPost.author.name}</span>
                  </Link>
                  <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-stone-500">
                    <span className="inline-flex items-center gap-1.5"><CalendarDays aria-hidden="true" className="h-4 w-4" />{formatPublishedDate(leadPost.createdAt)}</span>
                    <span className="inline-flex items-center gap-1.5"><Clock3 aria-hidden="true" className="h-4 w-4" />{leadPost.readTime}</span>
                  </div>
                </div>
              </div>
            </article>
          ) : (
            <div className="flex min-h-80 items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
              <div>
                <BookOpen aria-hidden="true" className="mx-auto h-8 w-8 text-orange-600" />
                <p className="mt-4 font-display text-2xl font-bold text-stone-900">The next useful story starts here.</p>
                <p className="mt-2 text-sm text-stone-600">Be the first to share something worth knowing.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
