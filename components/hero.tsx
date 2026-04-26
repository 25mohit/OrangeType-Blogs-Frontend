"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import typingHeroAnimation from "@/public/lottie/typing-hero.json";
import sharingHeroAnimation from "@/public/lottie/sharing-hero.json";
import publishHeroAnimation from "@/public/lottie/publish-hero.json";
import { LottiePlayer } from "@/components/lottie-player";

type HeroSlide = {
  badge: string;
  title: string;
  description: string;
  ctaHref: string;
  ctaLabel: string;
  animationData: object;
};

const HERO_SLIDES: HeroSlide[] = [
  {
    badge: "Built for writers, typists, and tech storytellers",
    title: "Publish skillful blogs on typing, computers, and useful software.",
    description:
      "Launch a community-first blogging platform where anyone can register, share tutorials, publish reviews, and build a profile.",
    ctaHref: "/register",
    ctaLabel: "Start Writing",
    animationData: publishHeroAnimation,
  },
  {
    badge: "Level up your typing journey",
    title: "Share your tips, progress with the OrangeType community.",
    description:
      "Write practical guides and help others improve speed, consistency, and confidence.",
    ctaHref: "/write",
    ctaLabel: "Write a Blog",
    animationData: sharingHeroAnimation,
  },
  {
    badge: "From practice to publishing",
    title: "Turn everyday typing wins into blogs readers remember.",
    description:
      "Create posts around keyboard practice, tools, and productivity techniques.",
    ctaHref: "/latest-posts",
    ctaLabel: "Explore Blogs",
    animationData: typingHeroAnimation,
  },
];

export function Hero() {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const isEven = activeSlideIndex % 2 === 0;

  return (
    <section className="relative overflow-hidden pt-16 pb-12 sm:pt-24 sm:pb-20">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(45rem_50rem_at_top,theme(colors.orange.100),transparent)] opacity-40 dark:bg-[radial-gradient(45rem_50rem_at_top,theme(colors.orange.900),transparent)]" />
      <div className="absolute inset-y-0 right-1/2 -z-10 mr-16 w-[200%] origin-bottom-left skew-x-[-30deg] bg-white shadow-xl shadow-orange-600/10 ring-1 ring-orange-50 dark:bg-slate-950 dark:ring-white/5" />

      <div className="page-shell">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <div className="relative z-10">
            {HERO_SLIDES.map((slide, index) => {
              const isActive = index === activeSlideIndex;
              return (
                <div
                  key={index}
                  className={`transition-all duration-700 ease-in-out ${isActive ? "relative opacity-100 translate-y-0" : "absolute inset-0 opacity-0 translate-y-12 pointer-events-none"}`}
                >
                  <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-orange-600 dark:bg-orange-900/20 dark:text-orange-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-orange-600 animate-pulse" />
                    {slide.badge}
                  </div>

                  <h1 className="mt-8 font-display !text-[60px] max-sm:!text-5xl max-sm:!leading-[1.3] font-extrabold !leading-[1.2] tracking-tight text-slate-950 dark:text-white sm:text-7xl">
                    {slide.title.split(" ").map((word, i) => (
                      <span key={i} className={word.toLowerCase().includes("typing") || word.toLowerCase().includes("orangetype") ? "gradient-text" : ""}>
                        {word}{" "}
                      </span>
                    ))}
                  </h1>

                  <p className="mt-8 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">
                    {slide.description}
                  </p>

                  <div className="mt-10 flex flex-wrap gap-4">
                    <Link
                      href={slide.ctaHref}
                      className="group relative inline-flex items-center justify-center rounded-full bg-slate-950 px-8 py-4 text-sm font-bold text-white transition-all hover:bg-slate-800 hover:shadow-2xl hover:shadow-slate-900/20 dark:bg-orange-600 dark:hover:bg-orange-500"
                    >
                      {slide.ctaLabel}
                      <svg className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </Link>
                    <Link
                      href="/latest-posts"
                      className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-8 py-4 text-sm font-bold text-slate-900 transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
                    >
                      Explore Community
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="relative hidden lg:block">
            <div className="absolute inset-0 bg-gradient-to-tr from-orange-200 to-rose-200 blur-3xl opacity-30 dark:from-orange-900 dark:to-rose-900" />
            <div className="relative aspect-square overflow-hidden rounded-[2.5rem] border-8 border-white bg-slate-100 shadow-2xl dark:border-slate-900 dark:bg-slate-800">
              {HERO_SLIDES.map((slide, index) => (
                <div
                  key={index}
                  className={`absolute inset-0 flex items-center justify-center p-12 transition-all duration-700 ${index === activeSlideIndex ? "opacity-100 scale-100" : "opacity-0 scale-90"}`}
                >
                  <LottiePlayer animationData={slide.animationData} className="h-full w-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
