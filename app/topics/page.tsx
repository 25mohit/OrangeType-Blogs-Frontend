import Link from "next/link";
import {
  ArrowRight,
  BookOpenText,
  BriefcaseBusiness,
  Code2,
  Cpu,
  GraduationCap,
  HeartPulse,
  Keyboard,
  Landmark,
  Palette,
  Plane,
  Rocket,
  Telescope,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { CATEGORY_DEFINITIONS } from "@/lib/categories";
import { getPosts } from "@/lib/api";
import { buildPageMetadata } from "@/lib/seo-metadata";

type TopicVisual = {
  Icon: LucideIcon;
  card: string;
  badge: string;
  icon: string;
  orb: string;
  ring: string;
};

const topicVisuals: Record<string, TopicVisual> = {
  "technology-ai": { Icon: Cpu, card: "bg-[linear-gradient(145deg,#ffffff_30%,#fff1e6_100%)]", badge: "bg-orange-100 text-orange-800", icon: "text-orange-600/[0.16]", orb: "bg-orange-300/20", ring: "border-orange-300/30" },
  "programming-development": { Icon: Code2, card: "bg-[linear-gradient(145deg,#ffffff_30%,#eaf6ff_100%)]", badge: "bg-sky-100 text-sky-800", icon: "text-sky-700/[0.16]", orb: "bg-sky-300/20", ring: "border-sky-300/30" },
  "design-creativity": { Icon: Palette, card: "bg-[linear-gradient(145deg,#ffffff_30%,#f2edff_100%)]", badge: "bg-violet-100 text-violet-800", icon: "text-violet-700/[0.16]", orb: "bg-violet-300/20", ring: "border-violet-300/30" },
  "business-startups": { Icon: Rocket, card: "bg-[linear-gradient(145deg,#ffffff_30%,#fff4df_100%)]", badge: "bg-amber-100 text-amber-800", icon: "text-amber-700/[0.17]", orb: "bg-amber-300/20", ring: "border-amber-300/30" },
  "career-productivity": { Icon: BriefcaseBusiness, card: "bg-[linear-gradient(145deg,#ffffff_30%,#eafaf3_100%)]", badge: "bg-emerald-100 text-emerald-800", icon: "text-emerald-700/[0.16]", orb: "bg-emerald-300/20", ring: "border-emerald-300/30" },
  "education-learning": { Icon: GraduationCap, card: "bg-[linear-gradient(145deg,#ffffff_30%,#fff0f5_100%)]", badge: "bg-rose-100 text-rose-800", icon: "text-rose-700/[0.15]", orb: "bg-rose-300/20", ring: "border-rose-300/30" },
  "science-future": { Icon: Telescope, card: "bg-[linear-gradient(145deg,#ffffff_30%,#eef2ff_100%)]", badge: "bg-indigo-100 text-indigo-800", icon: "text-indigo-700/[0.16]", orb: "bg-indigo-300/20", ring: "border-indigo-300/30" },
  "health-wellness": { Icon: HeartPulse, card: "bg-[linear-gradient(145deg,#ffffff_30%,#ecfdf8_100%)]", badge: "bg-teal-100 text-teal-800", icon: "text-teal-700/[0.16]", orb: "bg-teal-300/20", ring: "border-teal-300/30" },
  "money-finance": { Icon: Landmark, card: "bg-[linear-gradient(145deg,#ffffff_30%,#f4f8e8_100%)]", badge: "bg-lime-100 text-lime-800", icon: "text-lime-800/[0.15]", orb: "bg-lime-300/20", ring: "border-lime-300/30" },
  "culture-society": { Icon: UsersRound, card: "bg-[linear-gradient(145deg,#ffffff_30%,#fff0ea_100%)]", badge: "bg-red-100 text-red-800", icon: "text-red-700/[0.14]", orb: "bg-red-300/20", ring: "border-red-300/30" },
  "arts-writing-entertainment": { Icon: BookOpenText, card: "bg-[linear-gradient(145deg,#ffffff_30%,#f8edff_100%)]", badge: "bg-fuchsia-100 text-fuchsia-800", icon: "text-fuchsia-700/[0.15]", orb: "bg-fuchsia-300/20", ring: "border-fuchsia-300/30" },
  "lifestyle-travel": { Icon: Plane, card: "bg-[linear-gradient(145deg,#ffffff_30%,#eaf9fb_100%)]", badge: "bg-cyan-100 text-cyan-800", icon: "text-cyan-700/[0.16]", orb: "bg-cyan-300/20", ring: "border-cyan-300/30" },
  "typing-keyboards": { Icon: Keyboard, card: "bg-[linear-gradient(145deg,#ffffff_30%,#f3f1ee_100%)]", badge: "bg-stone-200 text-stone-800", icon: "text-stone-700/[0.14]", orb: "bg-stone-300/25", ring: "border-stone-300/40" },
};

export const metadata: Metadata = buildPageMetadata({
  title: "Explore topics",
  description: "Discover OrangeType stories across technology, business, creativity, culture, learning, health, lifestyle, and more.",
  path: "/topics",
});

export default async function TopicsPage() {
  const posts = await getPosts();
  const counts = posts.reduce<Record<string, number>>((result, post) => {
    result[post.category] = (result[post.category] || 0) + 1;
    return result;
  }, {});

  return (
    <main className="bg-[#f7f5f2]">
      <section className="border-b border-stone-200 bg-[#fcfbf9] py-14 sm:py-20">
        <div className="page-shell">
          <p className="text-sm font-semibold text-orange-700">Explore OrangeType</p>
          <h1 className="mt-3 max-w-4xl font-display text-5xl font-bold tracking-[-0.04em] text-stone-950 sm:text-7xl">Find the ideas that move you.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-stone-600">Browse practical knowledge, lived experience, and creative perspectives from writers across the community.</p>
        </div>
      </section>

      <section className="page-shell py-12 sm:py-16" aria-label="All topics">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_DEFINITIONS.map((category, index) => {
            const visual = topicVisuals[category.slug];
            const Icon = visual.Icon;
            return (
            <Link key={category.slug} href={`/topics/${category.slug}`} className={`group relative isolate flex min-h-72 flex-col justify-between overflow-hidden rounded-2xl p-7 shadow-[0_10px_30px_rgba(28,25,23,0.06)] transition-all hover:-translate-y-1 hover:shadow-[0_20px_46px_rgba(28,25,23,0.13)] ${visual.card}`}>
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-80 blur-[1.5px] transition-[filter,opacity] duration-500 group-hover:opacity-90 group-hover:blur-[1px]">
                <span className={`absolute -right-14 -top-16 h-48 w-48 rounded-full blur-2xl transition-transform duration-500 group-hover:scale-125 ${visual.orb}`} />
                <span className={`absolute -right-9 top-5 h-32 w-32 rotate-12 rounded-[2.25rem] border-[18px] transition-transform duration-500 group-hover:rotate-6 ${visual.ring}`} />
                <Icon strokeWidth={1.15} className={`absolute right-5 top-7 h-24 w-24 transition-transform duration-500 group-hover:-translate-x-1 group-hover:translate-y-1 group-hover:scale-105 ${visual.icon}`} />
                <span className={`absolute -bottom-12 -left-12 h-32 w-32 rounded-full border-[22px] ${visual.ring}`} />
              </div>
              <div className="relative z-10">
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold shadow-sm ring-1 ring-white/70 ${visual.badge}`}>{String(index + 1).padStart(2, "0")}</span>
                <h2 className="mt-6 font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-stone-950 group-hover:text-orange-700">{category.name}</h2>
                <p className="mt-3 text-sm leading-6 text-stone-600">{category.description}</p>
              </div>
              <div className="relative z-10 mt-8 flex items-center justify-between text-sm">
                <span className="text-stone-500">{counts[category.name] || 0} {(counts[category.name] || 0) === 1 ? "story" : "stories"}</span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-orange-700">Explore <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
              </div>
            </Link>
          );})}
        </div>
      </section>
    </main>
  );
}
