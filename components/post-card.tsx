import Image from "next/image";
import Link from "next/link";
import { BlogPost } from "@/lib/types";
import { getPostCoverImage } from "@/lib/post-cover";
import { BlogMeta } from "@/components/blog-meta";

type PostCardProps = {
  post: BlogPost;
};

export function PostCard({ post }: PostCardProps) {
  const coverImage = getPostCoverImage(post);
  return (
    <article className="group h-full flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      {/* Image Container */}
      <Link href={`/blog/${post.slug}`} aria-label={`Read ${post.title}`} className="relative block aspect-[16/10] overflow-hidden">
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
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-6">
        <BlogMeta createdAt={post.createdAt} readTime={post.readTime} showViews={false} className="text-xs font-medium" />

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
          <BlogMeta views={post.views} showDate={false} showReadTime={false} className="text-xs" />
        </div>
      </div>
    </article>
  );
}
