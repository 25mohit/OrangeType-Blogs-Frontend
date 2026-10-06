import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Code2,
  Cpu,
  GraduationCap,
  Palette,
  Rocket,
  type LucideIcon,
} from "lucide-react";

type HomeTopic = {
  name: string;
  slug: string;
  description: string;
};

type TopicStyle = {
  Icon: LucideIcon;
  card: string;
  icon: string;
  accent: string;
};

const topicStyles: Record<string, TopicStyle> = {
  "technology-ai": { Icon: Cpu, card: "from-orange-50 to-white", icon: "text-orange-600/20", accent: "bg-orange-500" },
  "programming-development": { Icon: Code2, card: "from-sky-50 to-white", icon: "text-sky-700/20", accent: "bg-sky-500" },
  "design-creativity": { Icon: Palette, card: "from-violet-50 to-white", icon: "text-violet-700/20", accent: "bg-violet-500" },
  "business-startups": { Icon: Rocket, card: "from-amber-50 to-white", icon: "text-amber-700/20", accent: "bg-amber-500" },
  "career-productivity": { Icon: BriefcaseBusiness, card: "from-emerald-50 to-white", icon: "text-emerald-700/20", accent: "bg-emerald-500" },
  "education-learning": { Icon: GraduationCap, card: "from-rose-50 to-white", icon: "text-rose-700/20", accent: "bg-rose-500" },
};

const fallbackStyle: TopicStyle = {
  Icon: Cpu,
  card: "from-stone-100 to-white",
  icon: "text-stone-700/20",
  accent: "bg-stone-500",
};

export function HomeTopics({ topics }: { topics: HomeTopic[] }) {
  if (topics.length === 0) return null;

  return (
    <section aria-labelledby="topics-heading" className="bg-[#f7f5f2] py-14 sm:py-20">
      <div className="page-shell">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-orange-700">Follow your curiosity</p>
            <h2 id="topics-heading" className="mt-2 max-w-2xl font-display text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">
              There is always more to explore.
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-7 text-stone-600">
              Find practical ideas, thoughtful perspectives, and useful stories across the subjects that matter to you.
            </p>
          </div>
          <Link href="/topics" className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-stone-700 transition-colors hover:text-orange-700">
            Explore all topics <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.slice(0, 6).map((topic, index) => {
            const style = topicStyles[topic.slug] ?? fallbackStyle;
            const Icon = style.Icon;

            return (
              <Link
                key={topic.slug}
                href={`/topics/${topic.slug}`}
                className={`group relative isolate min-h-56 overflow-hidden rounded-2xl border border-white/80 bg-gradient-to-br p-6 shadow-[0_8px_24px_rgba(28,25,23,0.05)] transition-all hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(28,25,23,0.11)] ${style.card}`}
              >
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-75 blur-[1.5px] transition-[filter,opacity] duration-500 group-hover:opacity-90 group-hover:blur-[1px]">
                  <span className={`absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-10 ${style.accent}`} />
                  <Icon strokeWidth={1.15} className={`absolute right-5 top-5 h-20 w-20 transition-transform duration-500 group-hover:scale-105 ${style.icon}`} />
                  <span className="absolute -bottom-12 -left-10 h-24 w-24 rounded-full border-[18px] border-white/60" />
                </div>

                <span className={`block h-1 w-9 rounded-full ${style.accent}`} />
                <p className="mt-8 text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">Topic {String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 max-w-[85%] font-display text-2xl font-bold leading-tight tracking-[-0.02em] text-stone-950 transition-colors group-hover:text-orange-700">{topic.name}</h3>
                <p className="mt-3 line-clamp-2 max-w-[92%] text-sm leading-6 text-stone-600">{topic.description}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-orange-700">
                  Read stories <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
