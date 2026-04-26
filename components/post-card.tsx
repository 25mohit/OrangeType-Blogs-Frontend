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
    <article className="section-card max-sm:rounded-lg h-full overflow-hidden flex flex-col">
      {/* Image */}
      <div className="h-56">
        <img
          src={coverImage}
          alt={post.title}
          loading="lazy"
          className="object-cover w-full h-full"
        />
      </div>

      {/* Content */}
      <div className="flex flex-col justify-between flex-1 space-y-4 p-6 max-sm:px-2 max-sm:py-3">
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>{post.category}</span>
            <span>{post.readTime}</span>
          </div>

          <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-500">
            Published on {createdDate}
          </p>

          <Link href={`/blog/${post.slug}`}>
            <h3 className="font-display mt-3 text-2xl font-semibold text-ink transition hover:text-orange">
              {post.title}
            </h3>
          </Link>

          <p className="text-sm leading-7 text-slate-600">
            {post.excerpt}
          </p>
        </div>

        <div className="flex items-center justify-between text-sm text-slate-500">
          <Link href={`/u/${post.author.publicId}`} className="transition hover:text-orange">
            {post.author.name}
          </Link>
          <span>{post.views.toLocaleString()} views</span>
        </div>
      </div>
    </article>
  );
}
