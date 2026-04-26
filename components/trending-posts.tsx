import { BlogPost } from "@/lib/types";
import Link from "next/link";
import { formatPublishedDate } from "@/lib/format-date";

type TrendingPostsProps = {
  posts: BlogPost[];
};

export function TrendingPosts({ posts }: TrendingPostsProps) {
  return (
    <section className="py-12 border-y border-slate-100 dark:border-slate-800">
      <div className="page-shell">
        <div className="flex items-center gap-4 mb-8">
          <div className="h-8 w-8 rounded-full bg-orange-600 flex items-center justify-center text-white">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white uppercase">Trending on OrangeType</h2>
        </div>
        
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <div key={post._id} className="flex gap-6 items-start group">
              <span className="text-4xl font-extrabold text-slate-100 dark:text-slate-800 transition-colors group-hover:text-orange-100">
                0{index + 1}
              </span>
              <div className="space-y-2">
                <Link href={`/u/${post.author.publicId}`} className="flex items-center gap-2">
                  <div className="h-5 w-5 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold">
                    {post.author.name.charAt(0)}
                  </div>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{post.author.name}</span>
                </Link>
                <Link href={`/blog/${post.slug}`}>
                  <h3 className="font-bold text-slate-900 dark:text-white leading-snug group-hover:text-orange-600 transition-colors">
                    {post.title}
                  </h3>
                </Link>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {formatPublishedDate(post.createdAt)} · {post.readTime}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
