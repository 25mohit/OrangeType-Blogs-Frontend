import { Blog, Category } from "@/lib/server/models";
import { ensureUserPublicId } from "@/lib/server/auth";
import { sanitizeBlogHtml } from "@/lib/server/security";

export const defaultCategories = [
  ["Typing", "typing", "Typing techniques, drills, speed building, and accuracy improvement."],
  ["Keyboard", "keyboard", "Mechanical keyboards, accessories, layouts, and typing hardware."],
  ["Software", "software", "Apps, tools, utilities, and writing software for digital work."],
  ["Computer", "computer", "Computer tips, productivity setups, and technical guidance."],
  ["Productivity", "productivity", "Workflows, habits, focus systems, and creator efficiency."],
  ["Guides", "guides", "How-to articles, explainers, and structured learning content."],
  ["Coding", "coding", "Programming, development, coding tutorials, and best practices."],
  ["Designing", "designing", "UI/UX, graphic design, product design, and creative workflows."]
].map(([name, slug, description], index) => ({ name, slug, description, order: index + 1 }));

let categoryPromise: Promise<unknown> | null = null;
export async function ensureDefaultCategories() {
  categoryPromise ??= Promise.all(defaultCategories.map((category) =>
    Category.updateOne({ slug: category.slug }, { $setOnInsert: category }, { upsert: true })
  )).finally(() => { categoryPromise = null; });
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
    tags: blog.tags || [],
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
