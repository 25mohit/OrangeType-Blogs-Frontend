import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { Suspense } from "react";
import LatestPostsBlogs from "@/components/latest-posts-blogs";
import { CATEGORY_DEFINITIONS, findCategory } from "@/lib/categories";
import { getPaginatedPosts } from "@/lib/api";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const revalidate = 900;

export function generateStaticParams() {
  return CATEGORY_DEFINITIONS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = findCategory(slug);
  if (!category) return {};
  return buildPageMetadata({
    title: `${category.name} stories`,
    description: category.description,
    path: `/topics/${category.slug}`,
    keywords: [category.name, "OrangeType Blogs", "community stories", "independent writers"],
  });
}

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = findCategory(slug);
  if (!category || category.slug !== slug) notFound();
  const data = await getPaginatedPosts({ page: 1, limit: 12, category: category.name });
  const posts = data?.posts || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, totalPosts: 0, limit: 12 };

  return (
    <main>
      <section className="bg-[#f5f1eb] py-14 sm:py-20">
        <div className="page-shell">
          <Link href="/topics" className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-orange-700"><ArrowLeft aria-hidden="true" className="h-4 w-4" />All topics</Link>
          <p className="mt-9 text-sm font-semibold text-orange-700">Topic</p>
          <h1 className="mt-3 max-w-4xl font-display text-5xl font-bold tracking-[-0.04em] text-stone-950 sm:text-7xl">{category.name}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-stone-600">{category.description}</p>
          <p className="mt-6 text-sm font-medium text-stone-500">{pagination.totalPosts} {pagination.totalPosts === 1 ? "published story" : "published stories"}</p>
        </div>
      </section>

      <section className="page-shell py-12 sm:py-16">
        {posts.length ? (
          <Suspense fallback={<div className="min-h-[400px] animate-pulse rounded-3xl bg-stone-100" />}>
            <LatestPostsBlogs
              initialPosts={posts}
              initialPagination={pagination}
              availableCategories={[]}
              initialCategory={category.name}
              fixedCategory={category.name}
            />
          </Suspense>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-6 py-16 text-center">
            <h2 className="font-display text-3xl font-bold text-stone-950">This topic is ready for its first story.</h2>
            <p className="mx-auto mt-3 max-w-xl text-stone-600">Share something useful, personal, or surprising with readers interested in {category.name.toLowerCase()}.</p>
            <Link href="/write" className="mt-7 inline-flex rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-700">Write a story</Link>
          </div>
        )}
      </section>
    </main>
  );
}
