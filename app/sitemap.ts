// app/sitemap.ts
import { requiredGetJson } from "@/lib/api";
import type { BlogPost, Category } from "@/lib/types";
import { isProductionSeo } from "@/lib/seo-environment";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

/** Indexable static routes (blog URLs are appended from the API). */
const STATIC_PATHS: { path: string; changeFrequency: "weekly" | "monthly"; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/write", changeFrequency: "monthly", priority: 0.7 },
  { path: "/login", changeFrequency: "monthly", priority: 0.5 },
  { path: "/register", changeFrequency: "monthly", priority: 0.5 },
  { path: "/topics", changeFrequency: "weekly", priority: 0.8 },
  { path: "/privacy-policy", changeFrequency: "monthly", priority: 0.4 },
  { path: "/terms", changeFrequency: "monthly", priority: 0.4 },
];

export default async function sitemap() {
  if (!isProductionSeo()) {
    return [];
  }

  const base = getSiteUrl();
  // A failed upstream request must produce an error response. Returning the
  // static subset would let crawlers cache an incomplete sitemap as valid.
  const [posts, categories] = await Promise.all([
    requiredGetJson<BlogPost[]>("/blogs"),
    requiredGetJson<Category[]>("/categories"),
  ]);

  const staticEntries = STATIC_PATHS.map(({ path, changeFrequency, priority }) => ({
    url: `${base}${path === "/" ? "" : path}`,
    lastModified: new Date(),
    changeFrequency,
    priority,
  }));

  const blogEntries = posts.map((post) => ({
    url: `${base}/blog/${post.slug}`,
    lastModified: post.createdAt,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const topicEntries = categories.map((category) => ({
    url: `${base}/topics/${category.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticEntries, ...topicEntries, ...blogEntries];
}
