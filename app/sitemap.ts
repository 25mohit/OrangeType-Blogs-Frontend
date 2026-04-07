// app/sitemap.ts
import { getPosts } from "@/lib/api";
import { getSiteUrl } from "@/lib/site-url";

export default async function sitemap() {
  const base = getSiteUrl();
  const posts = await getPosts();

  return posts.map((post) => ({
    url: `${base}/blog/${post.slug}`,
    lastModified: post.createdAt,
  }));
}