import { GoogleGenerativeAI } from "@google/generative-ai";
import mongoose from "mongoose";
import { after } from "next/server";
import { Blog, Category, ProcessedNews, User } from "@/lib/server/models";
import { ensureDefaultCategories, uniqueSlug } from "@/lib/server/content";
import { ApiError, cleanText, sanitizeBlogHtml } from "@/lib/server/security";
import { buildEventEmail, sendEmail } from "@/lib/server/email";

const aiNewsTopics: Record<string, { query: string; coverImage: string }> = {
  "technology-ai": { query: "artificial intelligence OR software launch OR cybersecurity OR consumer technology", coverImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&h=630&q=80" },
  "programming-development": { query: "programming language OR developer tools OR coding framework OR open source", coverImage: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=1200&h=630&q=80" },
  "design-creativity": { query: "UI UX design OR product design OR graphic design trends", coverImage: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1200&h=630&q=80" },
  "business-startups": { query: "startup launch OR small business technology OR entrepreneurship innovation", coverImage: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&h=630&q=80" },
  "career-productivity": { query: "future of work OR workplace productivity OR career technology", coverImage: "https://images.unsplash.com/photo-1484417894907-623942c8ea29?auto=format&fit=crop&w=1200&h=630&q=80" },
  "science-future": { query: "science discovery OR space technology OR engineering innovation", coverImage: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1200&h=630&q=80" },
  "typing-keyboards": { query: "typing technology OR mechanical keyboard OR keyboard layout ergonomics", coverImage: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=1200&h=630&q=80" },
};

function decodeXml(value: string) {
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}

async function latestNews(query: string) {
  const response = await fetch(`https://news.google.com/rss/search?q=${encodeURIComponent(query)}+when:1d&hl=en-US&gl=US&ceid=US:en`, {
    headers: { "User-Agent": "OrangeTypeBlogBot/1.0" }, cache: "no-store"
  });
  if (!response.ok) throw new Error(`Google News returned ${response.status}`);
  const xml = await response.text();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((match) => {
    const title = match[1].match(/<title>([\s\S]*?)<\/title>/)?.[1];
    const link = match[1].match(/<link>([\s\S]*?)<\/link>/)?.[1];
    return title && link ? { title: decodeXml(title.trim()), link: decodeXml(link.trim()) } : null;
  }).filter((item): item is { title: string; link: string } => Boolean(item));
}

export async function generateNewsBlog() {
  if (!process.env.GEMINI_API_KEY) throw new ApiError(503, "GEMINI_API_KEY is not configured");
  const authorId = process.env.AI_USER_UUID;
  if (!authorId) throw new ApiError(503, "AI_USER_UUID is not configured");
  const author = mongoose.isValidObjectId(authorId) ? await User.findById(authorId).select("name email") : null;
  if (!author) {
    throw new ApiError(503, "AI_USER_UUID must reference an existing user");
  }
  await ensureDefaultCategories();
  const categories = await Category.find({ slug: { $in: Object.keys(aiNewsTopics) } }).select("name slug");
  const selected = categories[Math.floor(Math.random() * categories.length)];
  if (!selected) throw new ApiError(503, "No AI news categories are configured");
  const topic = aiNewsTopics[selected.slug];
  const news = await latestNews(topic.query);
  let item: { title: string; link: string } | undefined;
  for (const candidate of news) {
    if (!(await ProcessedNews.exists({ url: candidate.link }))) { item = candidate; break; }
  }
  if (!item) return null;

  const model = new GoogleGenerativeAI(process.env.GEMINI_API_KEY).getGenerativeModel({ model: "gemini-2.5-flash", generationConfig: { responseMimeType: "application/json" } });
  const prompt = `Write an original, factual article for the ${JSON.stringify(selected.name)} category inspired by this headline: ${JSON.stringify(item.title)}. Source URL: ${JSON.stringify(item.link)}. Return JSON with title (max 110 chars), excerpt (max 250 chars), content (semantic HTML, at least 600 words), and tags (3-5 strings). Distinguish known facts from analysis, avoid medical or financial advice, and do not include scripts, embeds, forms, tracking markup, unsupported claims, or pretend you read material not provided.`;
  const result = await model.generateContent(prompt);
  const parsed = JSON.parse(result.response.text().replace(/^```json\s*|\s*```$/g, "").trim()) as JsonRecord;
  const title = cleanText(parsed.title, 110);
  const excerpt = cleanText(parsed.excerpt, 250);
  const content = sanitizeBlogHtml(parsed.content);
  if (!title || !excerpt || !content) throw new Error("Gemini returned incomplete blog content");
  const blog = await Blog.create({
    title, slug: await uniqueSlug(title), excerpt, content, category: selected.name,
    coverImage: topic.coverImage,
    tags: Array.isArray(parsed.tags) ? parsed.tags.map((tag: unknown) => cleanText(tag, 40).toLowerCase()).filter(Boolean).slice(0, 5) : [],
    author: authorId, status: "published", publishedAt: new Date(),
    aiGenerated: true, sourceUrl: item.link, sourceTitle: item.title
  });
  await ProcessedNews.create({ url: item.link, title: item.title });
  if (author.email) {
    const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.CLIENT_URL || "http://localhost:3000").replace(/\/$/, "");
    const blogUrl = `${baseUrl}/blog/${blog.slug}`;
    after(async () => {
      try {
        await sendEmail({
          to: author.email,
          subject: `AI blog published: ${blog.title}`,
          text: `Your automated news blog is now live: ${blogUrl}`,
          html: buildEventEmail({
            title: "Your AI blog is live",
            greetingName: author.name,
            intro: "OrangeType generated and published a new automated news article.",
            highlightLabel: "Published blog",
            highlightValue: blog.title,
            ctaLabel: "View blog",
            ctaUrl: blogUrl
          })
        });
      } catch (error) {
        console.error("AI blog notification email failed", error);
      }
    });
  }
  return blog;
}

type JsonRecord = Record<string, any>;
