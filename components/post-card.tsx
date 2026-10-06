import Link from "next/link";
import { BlogPost } from "@/lib/types";
import { getFallbackPostCoverImage, getPostCoverImage } from "@/lib/post-cover";
import { PostCoverImage } from "@/components/post-cover-image";
import { BlogMeta } from "@/components/blog-meta";

type PostCardProps = {
  post: BlogPost;
};

export function PostCard({ post }: PostCardProps) {
  const coverImage = getPostCoverImage(post);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_10px_32px_rgba(28,25,23,0.1)] transition-shadow duration-300 hover:shadow-[0_16px_42px_rgba(28,25,23,0.14)]">
      <Link href={`/blog/${post.slug}`} aria-label={`Read ${post.title}`} className="relative block aspect-[16/10] overflow-hidden bg-stone-100">
        <PostCoverImage
          src={coverImage}
          fallbackSrc={getFallbackPostCoverImage()}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
        />
      </Link>

      <div className="flex flex-1 flex-col px-6 pb-6 pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-semibold text-orange-700">{post.category}</p>
          {post.aiGenerated && <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-violet-800">AI-assisted</span>}
        </div>

        <Link href={`/blog/${post.slug}`} className="mt-2 block">
          <h3 className="font-display text-2xl font-bold leading-[1.18] tracking-[-0.015em] text-stone-950 transition-colors group-hover:text-orange-700">
            {post.title}
          </h3>
        </Link>

        <p className="mt-3 line-clamp-2 text-sm leading-6 text-stone-600">
          {post.excerpt}
        </p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          <Link 
            href={`/u/${post.author.publicId}`} 
            className="text-sm font-semibold text-stone-700 transition-colors hover:text-orange-700"
          >
            {post.author.name}
          </Link>
          <BlogMeta createdAt={post.createdAt} readTime={post.readTime} showViews={false} className="text-xs" />
        </div>
      </div>
    </article>
  );
}
