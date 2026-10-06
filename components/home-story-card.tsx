import Link from "next/link";
import { CalendarDays, Clock3 } from "lucide-react";
import type { BlogPost } from "@/lib/types";
import { formatPublishedDate } from "@/lib/format-date";
import { getFallbackPostCoverImage, getPostCoverImage } from "@/lib/post-cover";
import { PostCoverImage } from "@/components/post-cover-image";

export function HomeStoryCard({ post }: { post: BlogPost }) {
  return (
    <article className="group flex h-full flex-col pb-8">
      <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/10] overflow-hidden rounded-xl bg-stone-100">
        <PostCoverImage src={getPostCoverImage(post)} fallbackSrc={getFallbackPostCoverImage()} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.025]" />
      </Link>
      <div className="flex flex-1 flex-col pt-5">
        <div className="flex flex-wrap items-center gap-2"><p className="text-xs font-semibold text-orange-700">{post.category}</p>{post.aiGenerated && <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-violet-800">AI-assisted</span>}</div>
        <Link href={`/blog/${post.slug}`}><h3 className="mt-2 font-display text-2xl font-bold leading-tight tracking-[-0.015em] text-stone-950 transition-colors group-hover:text-orange-700">{post.title}</h3></Link>
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-stone-600">{post.excerpt}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5 text-xs font-medium text-stone-500">
          <Link href={`/u/${post.author.publicId}`} className="font-semibold text-stone-700 hover:text-orange-700">{post.author.name}</Link>
          <span className="inline-flex items-center gap-1.5"><CalendarDays aria-hidden="true" className="h-3.5 w-3.5" />{formatPublishedDate(post.createdAt)}</span>
          <span className="inline-flex items-center gap-1.5"><Clock3 aria-hidden="true" className="h-3.5 w-3.5" />{post.readTime}</span>
        </div>
      </div>
    </article>
  );
}
