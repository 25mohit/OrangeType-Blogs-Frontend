export type CategoryDefinition = {
  name: string;
  slug: string;
  description: string;
  order: number;
};

export const CATEGORY_DEFINITIONS: CategoryDefinition[] = [
  { name: "Technology & AI", slug: "technology-ai", description: "Artificial intelligence, software, gadgets, cybersecurity, and the technology shaping daily life.", order: 1 },
  { name: "Programming & Development", slug: "programming-development", description: "Web and mobile development, cloud engineering, DevOps, open source, and programming practice.", order: 2 },
  { name: "Design & Creativity", slug: "design-creativity", description: "UI/UX, graphic and product design, photography, creative process, and visual communication.", order: 3 },
  { name: "Business & Startups", slug: "business-startups", description: "Entrepreneurship, marketing, leadership, small business, products, and building sustainable companies.", order: 4 },
  { name: "Career & Productivity", slug: "career-productivity", description: "Careers, freelancing, workplace lessons, habits, focus, and doing meaningful work well.", order: 5 },
  { name: "Education & Learning", slug: "education-learning", description: "Teaching, study methods, explainers, tutorials, lifelong learning, and sharing knowledge clearly.", order: 6 },
  { name: "Science & Future", slug: "science-future", description: "Science, engineering, space, climate, research, and ideas about what comes next.", order: 7 },
  { name: "Health & Wellness", slug: "health-wellness", description: "Fitness, nutrition, mental well-being, healthy routines, and personal experiences with wellness.", order: 8 },
  { name: "Money & Finance", slug: "money-finance", description: "Personal finance, saving, investing, financial literacy, and thoughtful money decisions.", order: 9 },
  { name: "Culture & Society", slug: "culture-society", description: "History, communities, identity, philosophy, social change, and the ideas that shape society.", order: 10 },
  { name: "Arts, Writing & Entertainment", slug: "arts-writing-entertainment", description: "Books, writing, film, music, gaming, art, reviews, and the stories behind creative work.", order: 11 },
  { name: "Lifestyle & Travel", slug: "lifestyle-travel", description: "Travel, food, home, relationships, hobbies, and useful lessons from everyday life.", order: 12 },
  { name: "Typing & Keyboards", slug: "typing-keyboards", description: "Typing technique, speed and accuracy, mechanical keyboards, layouts, ergonomics, and accessories.", order: 13 },
];

export const LEGACY_CATEGORY_MIGRATIONS: Record<string, string> = {
  Typing: "Typing & Keyboards",
  Keyboard: "Typing & Keyboards",
  Software: "Technology & AI",
  Computer: "Technology & AI",
  Productivity: "Career & Productivity",
  Guides: "Education & Learning",
  Coding: "Programming & Development",
  Designing: "Design & Creativity",
};

const categoryByName = new Map(CATEGORY_DEFINITIONS.map((category) => [category.name.toLowerCase(), category]));
const categoryBySlug = new Map(CATEGORY_DEFINITIONS.map((category) => [category.slug, category]));
const legacyByName = new Map(Object.entries(LEGACY_CATEGORY_MIGRATIONS).map(([name, target]) => [name.toLowerCase(), target]));

export function findCategory(value: unknown) {
  const normalized = String(value ?? "").trim().toLowerCase();
  if (!normalized) return undefined;
  const direct = categoryByName.get(normalized) || categoryBySlug.get(normalized);
  if (direct) return direct;
  const migratedName = legacyByName.get(normalized);
  return migratedName ? categoryByName.get(migratedName.toLowerCase()) : undefined;
}

export function canonicalCategoryName(value: unknown) {
  return findCategory(value)?.name || String(value ?? "").trim();
}

export function validCategoryInterests(values: unknown) {
  if (!Array.isArray(values)) return [];
  return Array.from(new Set(values.map((value) => findCategory(value)?.name).filter((value): value is string => Boolean(value)))).slice(0, 8);
}

