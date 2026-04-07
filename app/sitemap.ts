// app/sitemap.ts
import { getPosts } from "@/lib/api";
import { isProductionSeo } from "@/lib/seo-environment";
import { getSiteUrl } from "@/lib/site-url";

/** Indexable static routes (blog URLs are appended from the API). */
const STATIC_PATHS: { path: string; changeFrequency: "weekly" | "monthly"; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/write", changeFrequency: "monthly", priority: 0.7 },
  { path: "/login", changeFrequency: "monthly", priority: 0.5 },
  { path: "/register", changeFrequency: "monthly", priority: 0.5 },
  { path: "/forgot-password", changeFrequency: "monthly", priority: 0.3 },
  { path: "/profile", changeFrequency: "weekly", priority: 0.5 },
  { path: "/privacy-policy", changeFrequency: "monthly", priority: 0.4 },
  { path: "/terms", changeFrequency: "monthly", priority: 0.4 },
];

export default async function sitemap() {
  if (!isProductionSeo()) {
    return [];
  }

  const base = getSiteUrl();
  const posts = await getPosts();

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

  return [...staticEntries, ...blogEntries];
}