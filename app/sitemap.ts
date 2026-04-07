// app/sitemap.ts
import { getPosts } from "@/lib/api";

export default async function sitemap() {
    const posts = await getPosts();

    return posts.map((post) => ({
        url: `${process.env.NEXT_PUBLIC_SITE_URL}/blog/${post.slug}`,
        lastModified: post.createdAt,
    }));
}