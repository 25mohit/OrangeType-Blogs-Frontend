// app/sitemap.ts
import { getCategories, getPosts } from "@/lib/api";
import { isProductionSeo } from "@/lib/seo-environment";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";
export const revalidate = 300; // Revalidate cache every 5 minutes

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
  const [posts, categories] = await Promise.all([getPosts(), getCategories()]);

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
