import Image from "next/image";
import Link from "next/link";
import { BlogPost } from "@/lib/types";
import { getPostCoverImage } from "@/lib/post-cover";
import { formatPublishedDate } from "@/lib/format-date";

type PostCardProps = {
  post: BlogPost;
};

export function PostCard({ post }: PostCardProps) {
  const coverImage = getPostCoverImage(post);
  const createdDate = formatPublishedDate(post.createdAt);

  return (
    <article className="group h-full flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      {/* Image Container */}
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={coverImage}
          alt={post.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
        <div className="absolute top-4 left-4">
          <span className="inline-flex items-center rounded-full bg-white/90 backdrop-blur-md px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-900 shadow-sm">
            {post.category}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">
          <span>{createdDate}</span>
          <span className="h-1 w-1 rounded-full bg-slate-300" />
          <span>{post.readTime}</span>
        </div>

        <Link href={`/blog/${post.slug}`} className="mt-4 block">
          <h3 className="font-display text-2xl font-bold leading-tight text-slate-900 transition-colors group-hover:text-orange-600">
            {post.title}
          </h3>
        </Link>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {post.excerpt}
        </p>

        <div className="mt-auto pt-6 flex items-center justify-between">
          <Link 
            href={`/u/${post.author.publicId}`} 
            className="flex items-center gap-2 group/author"
          >
            <div className="h-7 w-7 rounded-full bg-orange-100 flex items-center justify-center text-[10px] font-bold text-orange-600 border border-orange-200">
              {post.author.name.charAt(0)}
            </div>
            <span className="text-sm font-semibold text-slate-700 transition-colors group-hover/author:text-orange-600">
              {post.author.name}
            </span>
          </Link>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            {post.views.toLocaleString()}
          </div>
        </div>
      </div>
    </article>
  );
}

