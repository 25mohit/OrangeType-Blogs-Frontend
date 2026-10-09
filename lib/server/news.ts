import { GoogleGenerativeAI } from "@google/generative-ai";
import mongoose from "mongoose";
import { AiGenerationSummary, Blog, Category, ProcessedNews, User } from "@/lib/server/models";
import { ensureDefaultCategories, uniqueSlug } from "@/lib/server/content";
import { ApiError, cleanText, sanitizeBlogHtml } from "@/lib/server/security";
import { buildEventEmail, sendEmail } from "@/lib/server/email";

type JsonRecord = Record<string, any>;
type NewsItem = { title: string; link: string; summary: string; publisher: string };
type TopicConfig = { query: string; imageQuery: string };
type CoverPhoto = {
  id: string;
  imageUrl: string;
  photographer: string;
  photographerUrl: string;
  downloadLocation: string;
};
type AuthorBlueprint = {
  key: "user1" | "user2" | "user3";
  envKey: "AI_USER_1_UUID" | "AI_USER_2_UUID" | "AI_USER_3_UUID";
  categoryEnvKey: "AI_USER_1_CATEGORIES" | "AI_USER_2_CATEGORIES" | "AI_USER_3_CATEGORIES";
  tasteEnvKey: "AI_USER_1_TASTE" | "AI_USER_2_TASTE" | "AI_USER_3_TASTE";
  defaultCategories: string[];
  editorialTaste: string;
};
type ResolvedAuthor = AuthorBlueprint & { id: string; name: string; email: string; categories: string[]; taste: string };
type GenerationResult =
  | { status: "generated"; category: string; categorySlug: string; authorId: string; authorName: string; blog: { id: string; title: string; slug: string } }
  | { status: "skipped"; category: string; categorySlug: string; authorId: string; authorName: string; reason: string }
  | { status: "failed"; category: string; categorySlug: string; authorId: string; authorName: string; error: string };

const aiNewsTopics: Record<string, TopicConfig> = {
  "technology-ai": { query: "artificial intelligence OR software launch OR cybersecurity OR consumer technology", imageQuery: "artificial intelligence technology" },
  "programming-development": { query: "programming language OR developer tools OR coding framework OR open source", imageQuery: "software development programming" },
  "design-creativity": { query: "UI UX design OR product design OR graphic design OR creative tools", imageQuery: "creative design studio" },
  "business-startups": { query: "startup launch OR small business OR entrepreneurship OR product strategy", imageQuery: "startup business team" },
  "career-productivity": { query: "future of work OR workplace productivity OR career development OR freelancing", imageQuery: "productive workspace career" },
  "education-learning": { query: "education innovation OR learning science OR teaching methods OR online learning", imageQuery: "education learning classroom" },
  "science-future": { query: "science discovery OR space technology OR climate research OR engineering innovation", imageQuery: "science research future" },
  "health-wellness": { query: "wellness research OR fitness science OR sleep health OR mental wellbeing study", imageQuery: "health wellness fitness" },
  "money-finance": { query: "personal finance education OR saving trends OR financial literacy OR consumer economics", imageQuery: "personal finance money" },
  "culture-society": { query: "culture society OR history discovery OR communities OR social change", imageQuery: "culture community society" },
  "arts-writing-entertainment": { query: "books writing film music art OR gaming culture", imageQuery: "books writing arts entertainment" },
  "lifestyle-travel": { query: "travel trends OR food culture OR home ideas OR everyday lifestyle", imageQuery: "travel lifestyle destination" },
  "typing-keyboards": { query: "keyboard OR mechanical keyboard OR typing speed OR keyboard ergonomics OR computer input", imageQuery: "mechanical keyboard typing" },
};

const authorBlueprints: AuthorBlueprint[] = [
  {
    key: "user1", envKey: "AI_USER_1_UUID", categoryEnvKey: "AI_USER_1_CATEGORIES", tasteEnvKey: "AI_USER_1_TASTE",
    defaultCategories: ["technology-ai", "programming-development", "science-future", "typing-keyboards"],
    editorialTaste: "Write for builders, developers, makers, and technically curious readers. Prefer practical explanations, concrete examples, architectural trade-offs, and useful takeaways over hype. Explain jargon on first use. When a claim cannot be verified from the supplied news lead, frame it as context or a possibility rather than fact. The voice should be precise, calm, deeply informed, and optimistic without sounding promotional.",
  },
  {
    key: "user2", envKey: "AI_USER_2_UUID", categoryEnvKey: "AI_USER_2_CATEGORIES", tasteEnvKey: "AI_USER_2_TASTE",
    defaultCategories: ["business-startups", "career-productivity", "education-learning", "money-finance"],
    editorialTaste: "Write for founders, operators, professionals, students, and people improving how they work and make decisions. Connect the news lead to real-world choices, incentives, risks, and second-order effects. Use clear frameworks, balanced pros and cons, and actionable questions. Avoid hustle-culture clichés, guaranteed outcomes, investment recommendations, and exaggerated claims. The voice should feel strategic, grounded, encouraging, and commercially aware.",
  },
  {
    key: "user3", envKey: "AI_USER_3_UUID", categoryEnvKey: "AI_USER_3_CATEGORIES", tasteEnvKey: "AI_USER_3_TASTE",
    defaultCategories: ["design-creativity", "health-wellness", "culture-society", "arts-writing-entertainment", "lifestyle-travel"],
    editorialTaste: "Write for a broad, thoughtful audience interested in creativity, culture, wellbeing, and everyday life. Use a human-centered angle, vivid but restrained storytelling, inclusive language, and accessible explanations. Explore why the subject matters to people and communities without stereotyping or manufacturing personal anecdotes. For health topics, provide general educational context only, acknowledge uncertainty, and never diagnose or prescribe. The voice should be warm, observant, culturally sensitive, and reflective.",
  },
];

const legacyTopicSlugs = ["technology-ai", "programming-development", "design-creativity", "business-startups", "career-productivity", "science-future", "typing-keyboards"];

function decodeXml(value: string) {
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}

function stripMarkup(value: string) {
  return decodeXml(value).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function normalizeGeneratedDashes(value: unknown) {
  return String(value ?? "").replace(/\s*[\u2013\u2014]\s*/g, " - ");
}

function unsplashHeaders(accessKey: string) {
  return { Authorization: `Client-ID ${accessKey}`, "Accept-Version": "v1" };
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function selectUniqueCoverPhoto(query: string): Promise<CoverPhoto> {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY?.trim();
  if (!accessKey) throw new Error("UNSPLASH_ACCESS_KEY is not configured");

  const endpoint = new URL("https://api.unsplash.com/photos/random");
  endpoint.searchParams.set("query", query);
  endpoint.searchParams.set("orientation", "landscape");
  endpoint.searchParams.set("content_filter", "high");
  endpoint.searchParams.set("count", "30");
  const response = await fetch(endpoint, { headers: unsplashHeaders(accessKey), cache: "no-store" });
  if (!response.ok) throw new Error(`Unsplash returned ${response.status}`);

  const photos = await response.json() as Array<{
    id?: string;
    urls?: { regular?: string };
    links?: { download_location?: string };
    user?: { name?: string; links?: { html?: string } };
  }>;
  for (const photo of photos) {
    if (!photo.id || !photo.urls?.regular || !photo.links?.download_location) continue;
    const imageKey = `unsplash:${photo.id}`;
    const imageBaseUrl = photo.urls.regular.split("?")[0];
    if (await Blog.exists({
      $or: [
        { coverImageKey: imageKey },
        { coverImage: { $regex: `^${escapeRegex(imageBaseUrl)}(?:\\?|$)` } },
      ],
    })) continue;
    const photographerUrl = new URL(photo.user?.links?.html || "https://unsplash.com");
    photographerUrl.searchParams.set("utm_source", "orangetype_blogs");
    photographerUrl.searchParams.set("utm_medium", "referral");
    return {
      id: imageKey,
      imageUrl: photo.urls.regular,
      photographer: cleanText(photo.user?.name || "Unsplash photographer", 100),
      photographerUrl: photographerUrl.toString(),
      downloadLocation: photo.links.download_location,
    };
  }
  throw new Error(`Unsplash did not return an unused cover image for ${query}`);
}

async function trackUnsplashDownload(downloadLocation: string) {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY?.trim();
  if (!accessKey) return;
  const response = await fetch(downloadLocation, { headers: unsplashHeaders(accessKey), cache: "no-store" });
  if (!response.ok) console.warn("Unsplash download tracking failed", { status: response.status });
}

async function latestNews(query: string, recency: "1d" | "7d" | "30d") {
  const response = await fetch(`https://news.google.com/rss/search?q=${encodeURIComponent(query)}+when:${recency}&hl=en-US&gl=US&ceid=US:en`, {
    headers: { "User-Agent": "OrangeTypeBlogBot/2.0" }, cache: "no-store"
  });
  if (!response.ok) throw new Error(`Google News returned ${response.status}`);
  const xml = await response.text();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((match) => {
    const title = match[1].match(/<title>([\s\S]*?)<\/title>/)?.[1];
    const link = match[1].match(/<link>([\s\S]*?)<\/link>/)?.[1];
    const description = match[1].match(/<description>([\s\S]*?)<\/description>/)?.[1] || "";
    const source = match[1].match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] || "";
    return title && link ? { title: decodeXml(title.trim()), link: decodeXml(link.trim()), summary: cleanText(stripMarkup(description), 600), publisher: cleanText(stripMarkup(source), 100) } : null;
  }).filter((item): item is NewsItem => Boolean(item));
}

function configuredCategories(blueprint: AuthorBlueprint) {
  const configured = process.env[blueprint.categoryEnvKey]?.split(",").map((value) => value.trim().toLowerCase()).filter(Boolean);
  const categories = Array.from(new Set(configured?.length ? configured : blueprint.defaultCategories));
  const unknown = categories.filter((slug) => !aiNewsTopics[slug]);
  if (unknown.length) throw new ApiError(503, `${blueprint.categoryEnvKey} contains unsupported categories: ${unknown.join(", ")}`);
  return categories;
}

async function resolveAuthors() {
  const configuredIds = authorBlueprints.map((blueprint, index) => process.env[blueprint.envKey] || (index === 0 ? process.env.AI_USER_UUID : undefined));
  const hasSecondaryAuthors = Boolean(configuredIds[1] || configuredIds[2]);
  if (hasSecondaryAuthors && (!configuredIds[0] || !configuredIds[1] || !configuredIds[2])) throw new ApiError(503, "AI_USER_1_UUID, AI_USER_2_UUID, and AI_USER_3_UUID must all be configured for multi-author generation");
  if (!configuredIds[0]) throw new ApiError(503, "AI_USER_1_UUID (or legacy AI_USER_UUID) is not configured");
  if (hasSecondaryAuthors && new Set(configuredIds).size !== 3) throw new ApiError(503, "Each AI author environment variable must reference a different user");

  const activeBlueprints = hasSecondaryAuthors ? authorBlueprints : [authorBlueprints[0]];
  const authors = await Promise.all(activeBlueprints.map(async (blueprint, index) => {
    const id = configuredIds[index] as string;
    const user = mongoose.isValidObjectId(id) ? await User.findById(id).select("name email") : null;
    if (!user) throw new ApiError(503, `${blueprint.envKey} must reference an existing user`);
    return { ...blueprint, id, name: user.name, email: user.email || "", categories: hasSecondaryAuthors ? configuredCategories(blueprint) : [], taste: [blueprint.editorialTaste, process.env[blueprint.tasteEnvKey]?.trim()].filter(Boolean).join("\n\nAdditional editor direction: ") } satisfies ResolvedAuthor;
  }));

  if (hasSecondaryAuthors) {
    const assignments = authors.flatMap((author) => author.categories.map((category) => ({ author: author.key, category })));
    const duplicates = assignments.filter((assignment, index) => assignments.findIndex((candidate) => candidate.category === assignment.category) !== index);
    if (duplicates.length) throw new ApiError(503, `AI author categories must not overlap: ${Array.from(new Set(duplicates.map((item) => item.category))).join(", ")}`);
    const missing = Object.keys(aiNewsTopics).filter((slug) => !assignments.some((assignment) => assignment.category === slug));
    if (missing.length) throw new ApiError(503, `Every AI category must have exactly one author. Missing: ${missing.join(", ")}`);
  } else {
    authors[0].categories = [legacyTopicSlugs[Math.floor(Math.random() * legacyTopicSlugs.length)]];
  }
  return { authors, mode: hasSecondaryAuthors ? "multi-author" as const : "legacy-single-author" as const };
}

async function reserveNewsItem(query: string) {
  const seenUrls = new Set<string>();
  for (const recency of ["1d", "7d", "30d"] as const) {
    const candidates = await latestNews(query, recency);
    for (const candidate of candidates) {
      if (seenUrls.has(candidate.link)) continue;
      seenUrls.add(candidate.link);
      try {
        await ProcessedNews.create({ url: candidate.link, title: candidate.title });
        return candidate;
      } catch (error: any) {
        if (error?.code !== 11000) throw error;
      }
    }
  }
  return null;
}

async function generateCategoryBlog(author: ResolvedAuthor, categorySlug: string, dateKey: string): Promise<GenerationResult> {
  const category = await Category.findOne({ slug: categorySlug }).select("name slug");
  if (!category) throw new Error(`Category ${categorySlug} is not configured`);
  const runKey = `${dateKey}:${categorySlug}`;
  if (await Blog.exists({ aiRunKey: runKey })) return { status: "skipped", category: category.name, categorySlug, authorId: author.id, authorName: author.name, reason: "Already generated today" };

  const topic = aiNewsTopics[categorySlug];
  const item = await reserveNewsItem(topic.query);
  if (!item) return { status: "skipped", category: category.name, categorySlug, authorId: author.id, authorName: author.name, reason: "No unprocessed news lead was available" };

  let published = false;
  try {
    const model = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string).getGenerativeModel({
      model: process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite",
      generationConfig: { responseMimeType: "application/json", temperature: 0.55 }
    });
    const prompt = `You are writing as a distinct OrangeType editorial voice.

AUTHOR VOICE AND TASTE
${author.taste}

ASSIGNMENT
Write an original article for the ${JSON.stringify(category.name)} category using only the supplied news lead as the timely starting point.
Headline: ${JSON.stringify(item.title)}
Publisher: ${JSON.stringify(item.publisher || "Not provided")}
News-feed summary: ${JSON.stringify(item.summary || "Not provided")}
Source URL: ${JSON.stringify(item.link)}

EDITORIAL REQUIREMENTS
- Let the evidence determine the length. Aim for 600–1,000 words when the lead supports it; write a shorter, focused article rather than padding a thin lead.
- Clearly separate facts present in the supplied lead from analysis, background knowledge, possibilities, and opinion.
- Never claim to have opened, interviewed, tested, or independently verified anything that was not supplied.
- Do not invent quotations, statistics, research findings, product capabilities, personal experiences, or named expert reactions.
- Avoid clickbait, keyword stuffing, promotional language, plagiarism, and close paraphrasing of the headline.
- Use only the standard ASCII hyphen (-). Never use an en dash (–) or em dash (—).
- For health content, provide general education only and state that readers should consult qualified professionals for personal decisions.
- For money content, provide general financial education only, explain risk and uncertainty, and never recommend a specific transaction.

NATURAL WRITING AND STRUCTURE
- Write in plain, direct English with a specific point of view grounded in the supplied lead. Prefer concrete nouns and active verbs over abstract language.
- Vary sentence and paragraph length naturally. Do not make every paragraph follow the same rhythm or number of sentences.
- Open with the most relevant fact or consequence. Do not begin with a sweeping statement about the modern world, a rhetorical question, or a summary of what the article will cover.
- Use zero to four descriptive H2/H3 headings only where the subject genuinely changes. Never use generic headings such as Introduction, Overview, Conclusion, Key Takeaways, The Road Ahead, or Looking Forward.
- Do not force a recap conclusion. End with a specific implication, unresolved question, practical next step, or grounded observation that adds something new.
- Use lists only for information that readers would naturally scan as a list. Do not turn ordinary paragraphs into repeated bold-label entries.
- Do not repeatedly name or address the intended audience. The author voice is internal guidance; never write phrases such as "for builders," "for founders," or "for today's readers" merely to signal relevance.
- Avoid mechanical balance formulas such as "while X has benefits, challenges remain," "not only X but also Y," and repeated pros-and-cons framing unless the evidence truly requires it.
- Avoid filler transitions and canned framing, including "In today's rapidly evolving world," "In an era of," "It is important to note," "This article explores," "Let's delve," "Moreover," "Furthermore," "In addition," and "Ultimately."
- Avoid stereotypical AI vocabulary and vague uplift, including delve, landscape, realm, pivotal, underscore, navigate, foster, transformative, multifaceted, testament, tapestry, game-changer, valuable signal, tangible progress, and unlock potential.
- Do not repeat the same claim in the introduction, body, and ending. Each paragraph must contribute a new fact, distinction, example, implication, or clearly labelled analysis.
- Do not manufacture specificity. If the lead is sparse, acknowledge the narrow evidence once in natural language and keep the article concise.
- Prefer a natural headline under 90 characters. Avoid a colon-and-subtitle construction unless it is essential for clarity.
- Before returning, silently edit the draft once: remove repetition, generic filler, unsupported claims, canned transitions, unnecessary headings, audience labels, and overly polished symmetry.

OUTPUT
- Use semantic HTML limited to headings, paragraphs, lists, blockquotes, strong/emphasis, and links. Do not include scripts, embeds, forms, tracking markup, an H1, or a duplicate title inside content.
- Return valid JSON only with: title (max 110 characters), excerpt (max 250 characters), content (semantic HTML), and tags (3–5 concise strings).`;
    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text().replace(/^```json\s*|\s*```$/g, "").trim()) as JsonRecord;
    const title = cleanText(normalizeGeneratedDashes(parsed.title), 110);
    const excerpt = cleanText(normalizeGeneratedDashes(parsed.excerpt), 250);
    const content = sanitizeBlogHtml(normalizeGeneratedDashes(parsed.content));
    if (!title || !excerpt || !content) throw new Error("Gemini returned incomplete blog content");
    const coverPhoto = await selectUniqueCoverPhoto(topic.imageQuery);
    const blog = await Blog.create({
      title, slug: await uniqueSlug(title), excerpt, content, category: category.name,
      coverImage: coverPhoto.imageUrl,
      coverImageKey: coverPhoto.id,
      coverImageCredit: coverPhoto.photographer,
      coverImageCreditUrl: coverPhoto.photographerUrl,
      tags: Array.isArray(parsed.tags) ? parsed.tags.map((tag: unknown) => cleanText(tag, 40).toLowerCase()).filter(Boolean).slice(0, 5) : [],
      author: author.id, status: "published", publishedAt: new Date(), aiGenerated: true, sourceUrl: item.link, sourceTitle: item.title, aiRunKey: runKey,
    });
    await trackUnsplashDownload(coverPhoto.downloadLocation).catch((error) => console.warn("Unsplash download tracking failed", error));
    published = true;
    return { status: "generated", category: category.name, categorySlug, authorId: author.id, authorName: author.name, blog: { id: String(blog._id), title: blog.title, slug: blog.slug } };
  } catch (error: any) {
    if (error?.code === 11000 && error?.keyPattern?.aiRunKey) return { status: "skipped", category: category.name, categorySlug, authorId: author.id, authorName: author.name, reason: "Already generated today" };
    throw error;
  } finally {
    if (!published) await ProcessedNews.deleteOne({ url: item.link }).catch(() => undefined);
  }
}

async function runWithConcurrency<T, R>(items: T[], concurrency: number, worker: (item: T) => Promise<R>) {
  const results = new Array<R>(items.length);
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await worker(items[index]);
    }
  }));
  return results;
}

async function sendPrimaryAuthorSummary(primary: ResolvedAuthor, expectedCategorySlugs: string[], dateKey: string) {
  if (!primary.email) return { delivered: false, reason: "primary-author-has-no-email" };
  const dailyBlogs = await Blog.find({ aiRunKey: { $regex: `^${dateKey}:` } }).select("title slug category aiRunKey").sort({ category: 1 });
  const completedCategories = new Set(dailyBlogs.map((blog: any) => String(blog.aiRunKey || "").slice(dateKey.length + 1)));
  const missingCategories = expectedCategorySlugs.filter((categorySlug) => !completedCategories.has(categorySlug));
  if (missingCategories.length) return { delivered: false, reason: "generation-incomplete", missingCategories };
  try {
    await AiGenerationSummary.create({ dateKey });
  } catch (error: any) {
    if (error?.code === 11000) return { delivered: false, reason: "already-sent" };
    throw error;
  }
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.CLIENT_URL || "http://localhost:3000").replace(/\/$/, "");
  const lines = dailyBlogs.map((blog: any) => `- ${blog.category}: ${blog.title} (${baseUrl}/blog/${blog.slug})`);
  try {
    const delivery = await sendEmail({
      to: primary.email,
      subject: `AI publishing summary: ${dailyBlogs.length} published on ${dateKey}`,
      text: ["OrangeType daily AI publishing completed.", `Published: ${dailyBlogs.length}`, "", ...lines].join("\n"),
      html: buildEventEmail({ title: "Daily AI publishing complete", greetingName: primary.name, intro: `OrangeType completed today's multi-author generation run. ${dailyBlogs.length} articles were published successfully.`, highlightLabel: "Daily result", highlightValue: `${dailyBlogs.length} published across ${new Set(dailyBlogs.map((blog: any) => blog.category)).size} categories`, ctaLabel: "View latest stories", ctaUrl: `${baseUrl}/latest-posts`, secondary: "This summary is sent only to the primary AI author account." }),
    });
    if (!delivery.delivered) {
      await AiGenerationSummary.deleteOne({ dateKey });
      return { delivered: false, reason: "email-provider-did-not-deliver" };
    }
    await AiGenerationSummary.updateOne({ dateKey }, { $set: { emailedAt: new Date(), publishedCount: dailyBlogs.length } });
    return { delivered: true };
  } catch (error) {
    await AiGenerationSummary.deleteOne({ dateKey }).catch(() => undefined);
    throw error;
  }
}

async function prepareDailyNewsRun() {
  if (!process.env.GEMINI_API_KEY) throw new ApiError(503, "GEMINI_API_KEY is not configured");
  await Promise.all([Blog.init(), ProcessedNews.init(), AiGenerationSummary.init()]);
  await ensureDefaultCategories();
  const { authors, mode } = await resolveAuthors();
  const dateKey = new Date().toISOString().slice(0, 10);
  const assignments = Array.from({ length: Math.max(...authors.map((author) => author.categories.length)) }, (_, categoryIndex) =>
    authors.map((author) => author.categories[categoryIndex] ? { author, categorySlug: author.categories[categoryIndex] } : null)
  ).flat().filter((assignment): assignment is { author: ResolvedAuthor; categorySlug: string } => Boolean(assignment));
  return { authors, mode, dateKey, assignments };
}

export async function getDailyNewsPlan() {
  const { mode, dateKey, assignments } = await prepareDailyNewsRun();
  return { date: dateKey, mode, categories: assignments.map(({ categorySlug }) => categorySlug) };
}

export async function generateDailyNewsCategory(categorySlug: string) {
  const { mode, dateKey, assignments } = await prepareDailyNewsRun();
  const assignment = assignments.find((candidate) => candidate.categorySlug === categorySlug);
  if (!assignment) throw new ApiError(400, `Category ${categorySlug} is not assigned to an AI author`);
  let result: GenerationResult;
  try {
    result = await generateCategoryBlog(assignment.author, categorySlug, dateKey);
  } catch (error) {
    console.error("AI category generation failed", { author: assignment.author.key, categorySlug, error });
    result = { status: "failed", category: categorySlug, categorySlug, authorId: assignment.author.id, authorName: assignment.author.name, error: error instanceof Error ? error.message : "Unknown generation error" };
  }
  if (result.status === "skipped") {
    console.info("AI category generation skipped", { author: assignment.author.key, categorySlug, reason: result.reason });
  }
  return { date: dateKey, mode, result };
}

export async function finalizeDailyNewsGeneration() {
  const { authors, mode, dateKey, assignments } = await prepareDailyNewsRun();
  const expectedCategories = assignments.map(({ categorySlug }) => categorySlug);
  const summaryEmail = await sendPrimaryAuthorSummary(authors[0], expectedCategories, dateKey);
  return { date: dateKey, mode, expectedCategories: expectedCategories.length, summaryEmail };
}

export async function generateDailyNewsBlogs() {
  const { authors, mode, dateKey, assignments } = await prepareDailyNewsRun();
  const results = await runWithConcurrency(assignments, 2, async ({ author, categorySlug }): Promise<GenerationResult> => {
    try {
      return await generateCategoryBlog(author, categorySlug, dateKey);
    } catch (error) {
      console.error("AI category generation failed", { author: author.key, categorySlug, error });
      return { status: "failed", category: categorySlug, categorySlug, authorId: author.id, authorName: author.name, error: error instanceof Error ? error.message : "Unknown generation error" };
    }
  });

  let summaryEmail: Awaited<ReturnType<typeof sendPrimaryAuthorSummary>> = { delivered: false, reason: "generation-incomplete" };
  try {
    summaryEmail = await sendPrimaryAuthorSummary(authors[0], assignments.map(({ categorySlug }) => categorySlug), dateKey);
  } catch (error) {
    console.error("AI publishing summary email failed", error);
  }
  return {
    date: dateKey, mode,
    totals: { assigned: assignments.length, generated: results.filter((result) => result.status === "generated").length, skipped: results.filter((result) => result.status === "skipped").length, failed: results.filter((result) => result.status === "failed").length },
    summaryEmail, results,
  };
}
