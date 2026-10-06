import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { CATEGORY_DEFINITIONS } from "@/lib/categories";
import { getPosts } from "@/lib/api";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Explore topics",
  description: "Discover OrangeType stories across technology, business, creativity, culture, learning, health, lifestyle, and more.",
  path: "/topics",
});

export default async function TopicsPage() {
  const posts = await getPosts();
  const counts = posts.reduce<Record<string, number>>((result, post) => {
    result[post.category] = (result[post.category] || 0) + 1;
    return result;
  }, {});

  return (
    <main className="bg-[#f7f5f2]">
      <section className="border-b border-stone-200 bg-[#fcfbf9] py-14 sm:py-20">
        <div className="page-shell">
          <p className="text-sm font-semibold text-orange-700">Explore OrangeType</p>
          <h1 className="mt-3 max-w-4xl font-display text-5xl font-bold tracking-[-0.04em] text-stone-950 sm:text-7xl">Find the ideas that move you.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-stone-600">Browse practical knowledge, lived experience, and creative perspectives from writers across the community.</p>
        </div>
      </section>

      <section className="page-shell py-12 sm:py-16" aria-label="All topics">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_DEFINITIONS.map((category, index) => (
            <Link key={category.slug} href={`/topics/${category.slug}`} className="group flex min-h-64 flex-col justify-between overflow-hidden rounded-2xl bg-white p-7 shadow-[0_10px_30px_rgba(28,25,23,0.06)] transition-all hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(28,25,23,0.1)]">
              <div>
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${index % 3 === 0 ? "bg-orange-100 text-orange-800" : index % 3 === 1 ? "bg-sky-100 text-sky-800" : "bg-violet-100 text-violet-800"}`}>{String(index + 1).padStart(2, "0")}</span>
                <h2 className="mt-6 font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-stone-950 group-hover:text-orange-700">{category.name}</h2>
                <p className="mt-3 text-sm leading-6 text-stone-600">{category.description}</p>
              </div>
              <div className="mt-8 flex items-center justify-between text-sm">
                <span className="text-stone-500">{counts[category.name] || 0} {(counts[category.name] || 0) === 1 ? "story" : "stories"}</span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-orange-700">Explore <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

