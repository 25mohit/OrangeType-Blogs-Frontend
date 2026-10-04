import Link from "next/link";
import { ArrowRight, Eye } from "lucide-react";
import type { BlogPost } from "@/lib/types";

export function TrendingPosts({ posts }: { posts: BlogPost[] }) {
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="trending-heading" className="border-b border-stone-200 bg-[#fcfbf9] py-14 sm:py-20">
      <div className="page-shell grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
        <div className="lg:pt-2">
          <p className="text-sm font-semibold text-orange-700">Popular this week</p>
          <h2 id="trending-heading" className="mt-3 max-w-sm font-display text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-stone-950 sm:text-5xl">Stories people keep coming back to.</h2>
          <p className="mt-5 max-w-sm text-base leading-7 text-stone-600">The most-read ideas from across the OrangeType community, ranked by real reader interest.</p>
          <Link href="/most-viewed-posts" className="mt-7 inline-flex items-center gap-2 border-b border-stone-400 pb-1 text-sm font-semibold text-stone-800 transition-colors hover:border-orange-600 hover:text-orange-700">
            Browse the most-read archive <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        <ol className="border-t border-stone-300">
          {posts.slice(0, 3).map((post) => (
            <li key={post._id} className="group border-b border-stone-300">
              <article className="grid gap-3 py-6 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8 sm:py-7">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-stone-500">
                    <span className="font-semibold text-orange-700">{post.category}</span>
                    <span aria-hidden="true">/</span>
                    <span>{post.author.name}</span>
                  </div>
                  <Link href={`/blog/${post.slug}`}><h3 className="mt-2 font-display text-2xl font-bold leading-tight tracking-[-0.015em] text-stone-950 transition-colors group-hover:text-orange-700 sm:text-[1.7rem]">{post.title}</h3></Link>
                </div>
                <div className="flex items-center gap-4 text-xs font-medium text-stone-500 sm:flex-col sm:items-end sm:gap-1">
                  <span>{post.readTime}</span>
                  <span className="inline-flex items-center gap-1.5"><Eye aria-hidden="true" className="h-3.5 w-3.5" />{post.views.toLocaleString()}</span>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
