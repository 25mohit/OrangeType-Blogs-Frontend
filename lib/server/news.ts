import { GoogleGenerativeAI } from "@google/generative-ai";
import crypto from "crypto";
import mongoose from "mongoose";
import { AiGenerationSummary, Blog, Category, ProcessedNews, User } from "@/lib/server/models";
import { ensureDefaultCategories, uniqueSlug } from "@/lib/server/content";
import { ApiError, cleanText, sanitizeBlogHtml } from "@/lib/server/security";
import { buildEventEmail, sendEmail } from "@/lib/server/email";

type JsonRecord = Record<string, any>;
type NewsItem = { title: string; link: string; summary: string; publisher: string };
type TopicConfig = { query: string; imageQuery: string };
type CampaignLink = { url: string; label: string; context: string };
type BrandCampaign = {
  key: string;
  brand: "OrangeType" | "SEONova";
  categorySlug: string;
  query: string;
  imageQuery: string;
  editorialBrief: string;
  links: CampaignLink[];
  inlineImage?: { src: string; alt: string; href: string };
};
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
type GenerationAssignment = { key: string; author: ResolvedAuthor; categorySlug: string; campaign?: BrandCampaign; scheduledFor: Date };
type PendingGenerationAssignment = Omit<GenerationAssignment, "scheduledFor">;
type GenerationResult =
  | { status: "generated"; generationKey: string; category: string; categorySlug: string; authorId: string; authorName: string; blog: { id: string; title: string; slug: string; scheduledFor: string } }
  | { status: "skipped"; generationKey: string; category: string; categorySlug: string; authorId: string; authorName: string; reason: string }
  | { status: "failed"; generationKey: string; category: string; categorySlug: string; authorId: string; authorName: string; error: string };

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

const brandCampaigns: BrandCampaign[] = [
  {
    key: "brand-orangetype-practice",
    brand: "OrangeType",
    categorySlug: "typing-keyboards",
    query: "typing practice OR touch typing OR typing accuracy OR typing education",
    imageQuery: "typing practice keyboard",
    editorialBrief: "Turn a current typing, learning, accessibility, or keyboard lead into a useful article about deliberate practice, accuracy, technique, or measurable improvement. OrangeType should appear as a relevant way to apply the article's advice, not as the subject of an advertisement.",
    links: [
      { url: "https://orangetype.in/practice", label: "OrangeType typing practice", context: "interactive typing practice with real-time feedback" },
      { url: "https://blogs.orangetype.in/", label: "OrangeType Blogs", context: "related practical guides and community articles" },
    ],
  },
  {
    key: "brand-orangetype-performance",
    brand: "OrangeType",
    categorySlug: "career-productivity",
    query: "typing speed productivity OR keyboard skills workplace OR typing test education",
    imageQuery: "typing speed productivity workspace",
    editorialBrief: "Connect a current work, education, productivity, or keyboard lead to typing performance, accuracy, sustainable practice, or skill measurement. Keep the article useful even for a reader who never clicks a product link.",
    links: [
      { url: "https://orangetype.in/typing-speed-test", label: "OrangeType typing speed test", context: "measuring WPM, accuracy, and consistency" },
      { url: "https://orangetype.in/features", label: "OrangeType features", context: "the platform's practice and progress-tracking capabilities" },
      { url: "https://blogs.orangetype.in/", label: "OrangeType Blogs", context: "more typing, keyboard, and productivity reading" },
    ],
  },
  {
    key: "brand-seonova-technical-audit",
    brand: "SEONova",
    categorySlug: "programming-development",
    query: "technical SEO OR website crawlability OR Core Web Vitals OR search indexing",
    imageQuery: "technical SEO website analytics",
    editorialBrief: "Use a current technical-search or web-platform lead to explain crawl evidence, indexability, performance, structured data, or prioritization. Describe SEONova narrowly and accurately as a tool for inspecting evidence and deciding what to improve; never promise rankings or automatic fixes.",
    links: [
      { url: "https://seonova.io/product/site-audit", label: "SEONova Site Audit", context: "reviewing crawl findings, affected pages, and prioritized technical issues" },
      { url: "https://seonova.io/", label: "SEONova", context: "connecting SEO evidence to a next action" },
    ],
    inlineImage: { src: "https://seonova.io/assets/L1.svg", alt: "SEONova", href: "https://seonova.io/" },
  },
  {
    key: "brand-seonova-keyword-strategy",
    brand: "SEONova",
    categorySlug: "business-startups",
    query: "SEO strategy OR keyword research OR search demand OR organic growth",
    imageQuery: "keyword research SEO strategy",
    editorialBrief: "Use a current search, content, or small-business lead to explain how teams can research demand, maintain focused keyword lists, and interpret first-party search performance without treating rankings as guaranteed outcomes.",
    links: [
      { url: "https://seonova.io/product/keyword-tracking", label: "SEONova Keyword Tracking", context: "researching terms and reviewing connected Search Console evidence" },
      { url: "https://seonova.io/", label: "SEONova", context: "bringing search signals into one decision workflow" },
    ],
    inlineImage: { src: "https://seonova.io/assets/L1.svg", alt: "SEONova", href: "https://seonova.io/" },
  },
  {
    key: "brand-seonova-ai-visibility",
    brand: "SEONova",
    categorySlug: "technology-ai",
    query: "AI search visibility OR answer engine optimization OR brand mentions AI search",
    imageQuery: "AI search analytics visibility",
    editorialBrief: "Use a current AI-search or discovery lead to examine prompt-level brand visibility, source inspection, competitor comparisons, and the limits of answer-engine tracking. Avoid implying universal provider coverage or guaranteed visibility gains.",
    links: [
      { url: "https://seonova.io/product/ai-visibility", label: "SEONova AI Visibility", context: "reviewing stored, timestamped brand and competitor mention runs" },
      { url: "https://seonova.io/", label: "SEONova", context: "prioritizing SEO and AI-search evidence" },
    ],
    inlineImage: { src: "https://seonova.io/assets/L1.svg", alt: "SEONova", href: "https://seonova.io/" },
  },
];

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
const DEFAULT_PUBLISH_WINDOW_START_UTC = "06:30";
const DEFAULT_PUBLISH_WINDOW_END_UTC = "17:30";

function utcWindowTime(dateKey: string, value: string, variableName: string) {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new ApiError(503, `${variableName} must use 24-hour UTC time in HH:mm format`);
  }
  const timestamp = new Date(`${dateKey}T${value}:00.000Z`);
  if (Number.isNaN(timestamp.getTime())) throw new ApiError(503, `${variableName} is invalid`);
  return timestamp;
}

function deterministicFraction(seed: string) {
  const value = crypto.createHash("sha256").update(seed).digest().readUInt32BE(0);
  return value / 0x1_0000_0000;
}

function assignRandomPublishTimes(dateKey: string, assignments: PendingGenerationAssignment[]): GenerationAssignment[] {
  if (!assignments.length) return [];
  const startValue = process.env.AI_PUBLISH_WINDOW_START_UTC?.trim() || DEFAULT_PUBLISH_WINDOW_START_UTC;
  const endValue = process.env.AI_PUBLISH_WINDOW_END_UTC?.trim() || DEFAULT_PUBLISH_WINDOW_END_UTC;
  const start = utcWindowTime(dateKey, startValue, "AI_PUBLISH_WINDOW_START_UTC");
  const end = utcWindowTime(dateKey, endValue, "AI_PUBLISH_WINDOW_END_UTC");
  if (end <= start) throw new ApiError(503, "AI_PUBLISH_WINDOW_END_UTC must be later than AI_PUBLISH_WINDOW_START_UTC");

  const randomizedOrder = [...assignments].sort((left, right) =>
    deterministicFraction(`${dateKey}:order:${left.key}`) - deterministicFraction(`${dateKey}:order:${right.key}`)
  );
  const slotDuration = (end.getTime() - start.getTime()) / randomizedOrder.length;

  return randomizedOrder.map((assignment, index) => {
    const positionWithinSlot = 0.2 + deterministicFraction(`${dateKey}:time:${assignment.key}`) * 0.6;
    const scheduledFor = new Date(start.getTime() + slotDuration * (index + positionWithinSlot));
    return { ...assignment, scheduledFor };
  });
}

function decodeXml(value: string) {
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}

function stripMarkup(value: string) {
  return decodeXml(value).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function normalizeGeneratedDashes(value: unknown) {
  return String(value ?? "").replace(/\s*[\u2013\u2014]\s*/g, " - ");
}

function htmlWordCount(value: string) {
  return value.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;
}

function htmlListCount(value: string) {
  return (value.match(/<(?:ul|ol)(?:\s[^>]*)?>/gi) || []).length;
}

function escapeHtmlText(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function hasContentLink(content: string, url: string) {
  return new RegExp(`href=["']${escapeRegex(url)}["']`, "i").test(content);
}

function unapprovedCampaignLinks(content: string, campaign?: BrandCampaign) {
  if (!campaign) return [];
  const allowed = new Set(campaign.links.map((link) => link.url));
  if (campaign.inlineImage) allowed.add(campaign.inlineImage.href);
  const brandHosts = campaign.brand === "OrangeType"
    ? new Set(["orangetype.in", "blogs.orangetype.in"])
    : new Set(["seonova.io"]);
  return [...content.matchAll(/href=["']([^"']+)["']/gi)].map((match) => match[1]).filter((href) => {
    try {
      const url = new URL(href);
      return brandHosts.has(url.hostname.toLowerCase()) && !allowed.has(url.toString());
    } catch {
      return false;
    }
  });
}

function ensureCampaignContent(content: string, campaign?: BrandCampaign) {
  if (!campaign) return content;
  let enriched = content;
  const missingLinks = campaign.links.filter((link) => !hasContentLink(enriched, link.url));
  if (missingLinks.length) {
    const resources = missingLinks.map((link) => `<a href="${escapeHtmlText(link.url)}">${escapeHtmlText(link.label)}</a> for ${escapeHtmlText(link.context)}`);
    const lead = resources.length === 1 ? resources[0] : `${resources.slice(0, -1).join(", ")}, and ${resources.at(-1)}`;
    enriched += `<p class="brand-resources"><strong>Useful next step:</strong> Explore ${lead}.</p>`;
  }
  if (campaign.inlineImage && !enriched.includes(campaign.inlineImage.src)) {
    const image = campaign.inlineImage;
    const visual = `<p class="brand-visual"><a href="${escapeHtmlText(image.href)}"><img src="${escapeHtmlText(image.src)}" alt="${escapeHtmlText(image.alt)}"></a></p>`;
    const firstParagraphEnd = enriched.indexOf("</p>");
    enriched = firstParagraphEnd >= 0
      ? `${enriched.slice(0, firstParagraphEnd + 4)}${visual}${enriched.slice(firstParagraphEnd + 4)}`
      : `${visual}${enriched}`;
  }
  return sanitizeBlogHtml(enriched);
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

async function generateCategoryBlog(author: ResolvedAuthor, categorySlug: string, dateKey: string, scheduledFor: Date, campaign?: BrandCampaign): Promise<GenerationResult> {
  const category = await Category.findOne({ slug: categorySlug }).select("name slug");
  if (!category) throw new Error(`Category ${categorySlug} is not configured`);
  const generationKey = campaign?.key || categorySlug;
  const runKey = `${dateKey}:${generationKey}`;
  if (await Blog.exists({ aiRunKey: runKey })) return { status: "skipped", generationKey, category: category.name, categorySlug, authorId: author.id, authorName: author.name, reason: "Already generated today" };

  const topic = campaign || aiNewsTopics[categorySlug];
  const item = await reserveNewsItem(topic.query);
  if (!item) return { status: "skipped", generationKey, category: category.name, categorySlug, authorId: author.id, authorName: author.name, reason: "No unprocessed news lead was available" };

  let published = false;
  try {
    const model = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string).getGenerativeModel({
      model: process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite",
      generationConfig: { responseMimeType: "application/json", temperature: 0.55 }
    });
    const campaignDirection = campaign ? `

BRAND-FOCUSED ASSIGNMENT
This is one of the daily ${campaign.brand} editorial articles.
Editorial angle: ${campaign.editorialBrief}
Include every following link exactly once or where naturally useful. The anchor text must describe the destination, and the surrounding sentence must be relevant to the article:
${campaign.links.map((link) => `- ${link.url} - suggested anchor: ${link.label}; use when discussing ${link.context}`).join("\n")}
- The article must remain independently useful and evidence-led. Do not write an advertisement, a product review, a fake testimonial, or a sales pitch.
- Do not claim first-hand use of the product. Do not invent features, results, customers, prices, guarantees, endorsements, or comparisons.
- Keep promotional brand mentions limited. Use the supplied links contextually instead of repeating the brand name or calls to action.
- Do not add any other link for this brand and do not alter the supplied URLs.
` : "";
    const prompt = `You are writing as a distinct OrangeType editorial voice.

AUTHOR VOICE AND TASTE
${author.taste}

ASSIGNMENT
Write an original article for the ${JSON.stringify(category.name)} category using only the supplied news lead as the timely starting point.
Headline: ${JSON.stringify(item.title)}
Publisher: ${JSON.stringify(item.publisher || "Not provided")}
News-feed summary: ${JSON.stringify(item.summary || "Not provided")}
Source URL: ${JSON.stringify(item.link)}
${campaignDirection}

EDITORIAL REQUIREMENTS
- Write a substantial article of 900–1,200 words. The article body must contain at least 850 words.
- If the supplied lead is brief, develop the article with relevant general background, clearly labelled analysis, practical implications, comparisons, and open questions. Never pad by repeating claims or inventing facts.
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
- Use three to five descriptive H2/H3 headings where the subject genuinely changes, normally with two or more developed paragraphs in each major section. Never use generic headings such as Introduction, Overview, Conclusion, Key Takeaways, The Road Ahead, or Looking Forward.
- Do not force a recap conclusion. End with a specific implication, unresolved question, practical next step, or grounded observation that adds something new.
- Include at least two purposeful, well-spaced list blocks in the article wherever readers would naturally scan steps, examples, checks, comparisons, or practical actions. Use three to six useful items per list, choosing ordered lists for sequences and unordered lists for grouped points.
- Introduce every list with a complete sentence and follow it with a paragraph that interprets or connects the items. Lists must support the surrounding argument rather than repeat it.
- Use <strong> sparingly inside paragraphs or list items to highlight a short lead phrase, key term, or distinction. Do not bold entire sentences or every list item.
- Nested lists are allowed when a point genuinely has sub-points, but keep nesting to one level. Do not indent ordinary paragraphs with spaces or empty elements.
- Do not repeatedly name or address the intended audience. The author voice is internal guidance; never write phrases such as "for builders," "for founders," or "for today's readers" merely to signal relevance.
- Avoid mechanical balance formulas such as "while X has benefits, challenges remain," "not only X but also Y," and repeated pros-and-cons framing unless the evidence truly requires it.
- Avoid filler transitions and canned framing, including "In today's rapidly evolving world," "In an era of," "It is important to note," "This article explores," "Let's delve," "Moreover," "Furthermore," "In addition," and "Ultimately."
- Avoid stereotypical AI vocabulary and vague uplift, including delve, landscape, realm, pivotal, underscore, navigate, foster, transformative, multifaceted, testament, tapestry, game-changer, valuable signal, tangible progress, and unlock potential.
- Do not repeat the same claim in the introduction, body, and ending. Each paragraph must contribute a new fact, distinction, example, implication, or clearly labelled analysis.
- Do not manufacture specificity. If the lead is sparse, acknowledge the narrow evidence once and add responsible context, analysis, examples, trade-offs, or practical implications instead of shortening the article.
- Prefer a natural headline under 90 characters. Avoid a colon-and-subtitle construction unless it is essential for clarity.
- Before returning, silently edit the draft once: remove repetition, generic filler, unsupported claims, canned transitions, unnecessary headings, audience labels, and overly polished symmetry.

OUTPUT
- Use semantic HTML limited to headings, paragraphs, lists, blockquotes, strong/emphasis, and links. Do not include scripts, embeds, forms, tracking markup, an H1, or a duplicate title inside content.
- Return compact HTML without indentation-only lines or formatting whitespace between block elements. Use HTML elements, not spaces or blank lines, to create structure.
- Return valid JSON only with: title (max 110 characters), excerpt (max 250 characters), content (semantic HTML), and tags (3–5 concise strings).`;
    let draft: { parsed: JsonRecord; title: string; excerpt: string; content: string } | null = null;
    let draftError = "Gemini returned incomplete blog content";
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const retryInstruction = attempt === 0 ? "" : `\n\nREVISION REQUIREMENT\nThe previous response was too short, incomplete, or insufficiently structured. Rewrite it from the original evidence as a fully developed 900–1,200 word article with at least 850 words, three to five meaningful section headings, and at least two purposeful list blocks containing three to six items each. Introduce and interpret each list. Use occasional short <strong> lead phrases, with no repetition or invented facts.`;
        const result = await model.generateContent(`${prompt}${retryInstruction}`);
        const parsed = JSON.parse(result.response.text().replace(/^```json\s*|\s*```$/g, "").trim()) as JsonRecord;
        const title = cleanText(normalizeGeneratedDashes(parsed.title), 110);
        const excerpt = cleanText(normalizeGeneratedDashes(parsed.excerpt), 250);
        const sanitizedContent = sanitizeBlogHtml(normalizeGeneratedDashes(parsed.content));
        const unapprovedLinks = unapprovedCampaignLinks(sanitizedContent, campaign);
        if (unapprovedLinks.length) {
          draftError = `Gemini returned unapproved ${campaign?.brand || "brand"} links: ${unapprovedLinks.join(", ")}`;
          continue;
        }
        const content = ensureCampaignContent(sanitizedContent, campaign);
        const wordCount = htmlWordCount(content);
        const listCount = htmlListCount(content);
        if (!title || !excerpt || !content) {
          draftError = "Gemini returned incomplete blog content";
          continue;
        }
        if (wordCount < 850) {
          draftError = `Gemini returned only ${wordCount} article words; at least 850 are required`;
          continue;
        }
        if (listCount < 2) {
          draftError = `Gemini returned only ${listCount} structured list blocks; at least 2 are required`;
          continue;
        }
        draft = { parsed, title, excerpt, content };
        break;
      } catch (error) {
        draftError = error instanceof Error ? error.message : "Gemini returned invalid blog content";
      }
    }
    if (!draft) throw new Error(draftError);
    const { parsed, title, excerpt, content } = draft;
    const coverPhoto = await selectUniqueCoverPhoto(topic.imageQuery);
    const blog = await Blog.create({
      title, slug: await uniqueSlug(title), excerpt, content, category: category.name,
      coverImage: coverPhoto.imageUrl,
      coverImageKey: coverPhoto.id,
      coverImageCredit: coverPhoto.photographer,
      coverImageCreditUrl: coverPhoto.photographerUrl,
      tags: Array.isArray(parsed.tags) ? parsed.tags.map((tag: unknown) => cleanText(tag, 40).toLowerCase()).filter(Boolean).slice(0, 5) : [],
      author: author.id, status: "scheduled", scheduledFor, publishedAt: null, aiGenerated: true, sourceUrl: item.link, sourceTitle: item.title, aiRunKey: runKey,
    });
    await trackUnsplashDownload(coverPhoto.downloadLocation).catch((error) => console.warn("Unsplash download tracking failed", error));
    published = true;
    return { status: "generated", generationKey, category: category.name, categorySlug, authorId: author.id, authorName: author.name, blog: { id: String(blog._id), title: blog.title, slug: blog.slug, scheduledFor: scheduledFor.toISOString() } };
  } catch (error: any) {
    if (error?.code === 11000 && error?.keyPattern?.aiRunKey) return { status: "skipped", generationKey, category: category.name, categorySlug, authorId: author.id, authorName: author.name, reason: "Already generated today" };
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

async function sendPrimaryAuthorSummary(primary: ResolvedAuthor, expectedGenerationKeys: string[], dateKey: string) {
  if (!primary.email) return { delivered: false, reason: "primary-author-has-no-email" };
  const dailyBlogs = await Blog.find({ aiRunKey: { $regex: `^${dateKey}:` } }).select("title slug category aiRunKey scheduledFor").sort({ scheduledFor: 1 });
  const completedGenerationKeys = new Set(dailyBlogs.map((blog: any) => String(blog.aiRunKey || "").slice(dateKey.length + 1)));
  const missingGenerationKeys = expectedGenerationKeys.filter((generationKey) => !completedGenerationKeys.has(generationKey));
  if (missingGenerationKeys.length) return { delivered: false, reason: "generation-incomplete", missingCategories: missingGenerationKeys };
  try {
    await AiGenerationSummary.create({ dateKey });
  } catch (error: any) {
    if (error?.code === 11000) return { delivered: false, reason: "already-sent" };
    throw error;
  }
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.CLIENT_URL || "http://localhost:3000").replace(/\/$/, "");
  const lines = dailyBlogs.map((blog: any) => `- ${blog.category}: ${blog.title} - ${new Date(blog.scheduledFor).toISOString()} (${baseUrl}/blog/${blog.slug})`);
  try {
    const delivery = await sendEmail({
      to: primary.email,
      subject: `AI generation summary: ${dailyBlogs.length} scheduled on ${dateKey}`,
      text: ["OrangeType daily AI generation completed.", `Scheduled: ${dailyBlogs.length}`, "", ...lines].join("\n"),
      html: buildEventEmail({ title: "Daily AI generation complete", greetingName: primary.name, intro: `OrangeType generated ${dailyBlogs.length} articles and distributed their publication times across today's configured window.`, highlightLabel: "Daily result", highlightValue: `${dailyBlogs.length} scheduled across ${new Set(dailyBlogs.map((blog: any) => blog.category)).size} categories`, ctaLabel: "Open OrangeType Blogs", ctaUrl: baseUrl, secondary: "Articles become public individually when their scheduled publication times arrive. This summary is sent only to the primary AI author account." }),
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
  const categoryAssignments: PendingGenerationAssignment[] = Array.from({ length: Math.max(...authors.map((author) => author.categories.length)) }, (_, categoryIndex) =>
    authors.map((author) => author.categories[categoryIndex] ? { key: author.categories[categoryIndex], author, categorySlug: author.categories[categoryIndex] } : null)
  ).flat().filter((assignment): assignment is PendingGenerationAssignment => Boolean(assignment));
  const dayNumber = Math.floor(Date.parse(`${dateKey}T00:00:00.000Z`) / 86_400_000);
  const campaignAssignments: PendingGenerationAssignment[] = mode === "multi-author" ? brandCampaigns.map((campaign, index) => ({
    key: campaign.key,
    author: authors[(dayNumber + index) % authors.length],
    categorySlug: campaign.categorySlug,
    campaign,
  })) : [];
  const assignments = assignRandomPublishTimes(dateKey, [...categoryAssignments, ...campaignAssignments]);
  return { authors, mode, dateKey, assignments };
}

export async function getDailyNewsPlan() {
  const { mode, dateKey, assignments } = await prepareDailyNewsRun();
  const generationKeys = assignments.map(({ key }) => key);
  return {
    date: dateKey,
    mode,
    jobs: generationKeys,
    categories: generationKeys,
    publicationSchedule: assignments.map(({ key, scheduledFor }) => ({ generationKey: key, scheduledFor: scheduledFor.toISOString() }))
  };
}

export async function generateDailyNewsCategory(generationKey: string) {
  const { mode, dateKey, assignments } = await prepareDailyNewsRun();
  const assignment = assignments.find((candidate) => candidate.key === generationKey);
  if (!assignment) throw new ApiError(400, `Generation job ${generationKey} is not assigned to an AI author`);
  let result: GenerationResult;
  try {
    result = await generateCategoryBlog(assignment.author, assignment.categorySlug, dateKey, assignment.scheduledFor, assignment.campaign);
  } catch (error) {
    console.error("AI generation job failed", { author: assignment.author.key, generationKey, categorySlug: assignment.categorySlug, error });
    result = { status: "failed", generationKey, category: assignment.categorySlug, categorySlug: assignment.categorySlug, authorId: assignment.author.id, authorName: assignment.author.name, error: error instanceof Error ? error.message : "Unknown generation error" };
  }
  if (result.status === "skipped") {
    console.info("AI generation job skipped", { author: assignment.author.key, generationKey, categorySlug: assignment.categorySlug, reason: result.reason });
  }
  return { date: dateKey, mode, result };
}

export async function finalizeDailyNewsGeneration() {
  const { authors, mode, dateKey, assignments } = await prepareDailyNewsRun();
  const expectedGenerationKeys = assignments.map(({ key }) => key);
  const summaryEmail = await sendPrimaryAuthorSummary(authors[0], expectedGenerationKeys, dateKey);
  return { date: dateKey, mode, expectedCategories: expectedGenerationKeys.length, summaryEmail };
}

export async function generateDailyNewsBlogs() {
  const { authors, mode, dateKey, assignments } = await prepareDailyNewsRun();
  const results = await runWithConcurrency(assignments, 2, async ({ key, author, categorySlug, campaign, scheduledFor }): Promise<GenerationResult> => {
    try {
      return await generateCategoryBlog(author, categorySlug, dateKey, scheduledFor, campaign);
    } catch (error) {
      console.error("AI generation job failed", { author: author.key, generationKey: key, categorySlug, error });
      return { status: "failed", generationKey: key, category: categorySlug, categorySlug, authorId: author.id, authorName: author.name, error: error instanceof Error ? error.message : "Unknown generation error" };
    }
  });

  let summaryEmail: Awaited<ReturnType<typeof sendPrimaryAuthorSummary>> = { delivered: false, reason: "generation-incomplete" };
  try {
    summaryEmail = await sendPrimaryAuthorSummary(authors[0], assignments.map(({ key }) => key), dateKey);
  } catch (error) {
    console.error("AI publishing summary email failed", error);
  }
  return {
    date: dateKey, mode,
    totals: { assigned: assignments.length, generated: results.filter((result) => result.status === "generated").length, skipped: results.filter((result) => result.status === "skipped").length, failed: results.filter((result) => result.status === "failed").length },
    summaryEmail, results,
  };
}
