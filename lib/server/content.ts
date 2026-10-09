import { Blog, Category } from "@/lib/server/models";
import { ensureUserPublicId } from "@/lib/server/auth";
import { safeHttpUrl, sanitizeBlogHtml } from "@/lib/server/security";
import { CATEGORY_DEFINITIONS, LEGACY_CATEGORY_MIGRATIONS } from "@/lib/categories";

export const defaultCategories = CATEGORY_DEFINITIONS;

let categoryPromise: Promise<unknown> | null = null;
export async function ensureDefaultCategories() {
  categoryPromise ??= (async () => {
    await Category.bulkWrite(defaultCategories.map((category) => ({
      updateOne: {
        filter: { slug: category.slug },
        update: { $set: category },
        upsert: true,
      },
    })));

    await Promise.all(Object.entries(LEGACY_CATEGORY_MIGRATIONS).map(([legacyName, category]) =>
      Blog.updateMany(
        { category: legacyName },
        legacyName === "Guides"
          ? { $set: { category }, $addToSet: { tags: "guide" } }
          : { $set: { category } }
      )
    ));

    await Category.deleteMany({
      slug: { $in: ["typing", "keyboard", "software", "computer", "productivity", "guides", "coding", "designing"] },
    });
  })().finally(() => { categoryPromise = null; });
  return categoryPromise;
}

export function readTime(content: unknown) {
  const text = String(content ?? "").replace(/<[^>]*>/g, " ");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 180))} min read`;
}

export function formatBlog(blog: any, explicitUser?: any) {
  const user = explicitUser || blog.author || {};
  const name = user.name || "OrangeType Writer";
  const createdAt = blog.status === "published" && blog.publishedAt ? blog.publishedAt : blog.createdAt;
  return {
    _id: blog._id,
    slug: blog.slug,
    title: blog.title,
    excerpt: blog.excerpt,
    content: sanitizeBlogHtml(blog.content),
    category: blog.category,
    coverImage: blog.coverImage,
    coverImageCredit: blog.coverImageCredit || "",
    coverImageCreditUrl: safeHttpUrl(blog.coverImageCreditUrl, true),
    tags: blog.tags || [],
    aiGenerated: Boolean(blog.aiGenerated),
    sourceUrl: safeHttpUrl(blog.sourceUrl, true),
    sourceTitle: blog.sourceTitle || "",
    readTime: readTime(blog.content),
    views: blog.views || 0,
    likesCount: blog.likedBy?.length || 0,
    favoritesCount: blog.favoritedBy?.length || 0,
    featured: Boolean(blog.featured),
    status: blog.status,
    scheduledFor: blog.scheduledFor,
    publishedAt: blog.publishedAt,
    editedAt: blog.editedAt,
    createdAt,
    updatedAt: blog.editedAt || createdAt,
    author: {
      name,
      publicId: user.publicId || "",
      username: `@${name.replace(/\s+/g, "").toLowerCase()}`,
      avatar: user.avatar || name.split(" ").slice(0, 2).map((part: string) => part[0]).join("").toUpperCase(),
      bio: user.bio || ""
    }
  };
}

export function formatBlogSummary(blog: any, explicitUser?: any) {
  const summary: Record<string, unknown> = { ...formatBlog(blog, explicitUser) };
  delete summary.content;
  return summary;
}

export async function populateAndFormat(blog: any) {
  if (!blog.populated?.("author")) await blog.populate("author", "name bio publicId avatar");
  await ensureUserPublicId(blog.author);
  return formatBlog(blog);
}

export async function uniqueSlug(title: string, excludedId?: unknown) {
  const base = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "post";
  let slug = base;
  let suffix = 1;
  while (await Blog.exists({ slug, ...(excludedId ? { _id: { $ne: excludedId } } : {}) })) slug = `${base}-${suffix++}`;
  return slug;
}
