"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import animationData from "@/public/lottie/typing-hero.json";
import { LottiePlayer } from "@/components/lottie-player";

type HeroSlide = {
  badge: string;
  title: string;
  description: string;
  ctaHref: string;
  ctaLabel: string;
  lottieSide: "left" | "right";
};

const HERO_SLIDES: HeroSlide[] = [
  {
    badge: "Built for writers, typists, and tech storytellers",
    title: "Publish skillful blogs on typing, computers, and useful software.",
    description:
      "Launch a community-first blogging platform where anyone can register, share tutorials, publish reviews, and build a profile around writing and digital productivity.",
    ctaHref: "/register",
    ctaLabel: "Start Writing",
    lottieSide: "right",
  },
  {
    badge: "Level up your typing journey",
    title: "Share your progress, tips, and workflows with the OrangeType community.",
    description:
      "Write practical guides, explainers, and setup stories that help other learners improve speed, consistency, and confidence every day.",
    ctaHref: "/write",
    ctaLabel: "Write a Blog",
    lottieSide: "left",
  },
  {
    badge: "From practice to publishing",
    title: "Turn everyday typing wins into blog stories readers remember.",
    description:
      "Create posts around keyboard practice, software tools, and productivity techniques, then build your public profile as a focused creator.",
    ctaHref: "/latest-posts",
    ctaLabel: "Explore Blogs",
    lottieSide: "right",
  },
];

export function Hero() {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveSlideIndex((current) => (current + 1) % HERO_SLIDES.length);
    }, 5500);

    return () => window.clearInterval(intervalId);
  }, []);

  const activeSlide = HERO_SLIDES[activeSlideIndex];
  const isLottieOnLeft = activeSlide.lottieSide === "left";

  return (
    <section className="page-shell py-10 sm:py-16">
      <div className="section-card overflow-hidden p-8 lg:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className={`${isLottieOnLeft ? "lg:order-2" : "lg:order-1"} relative z-10 transition-all duration-500`}>
            <span className="inline-flex rounded-full bg-orange/10 px-4 py-2 text-sm font-semibold text-orange">
              {activeSlide.badge}
            </span>
            <h1 className="mt-6 max-w-3xl font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl lg:text-6xl">
              {activeSlide.title.includes("skillful blogs") ? (
                <>
                  Publish <span className="gradient-text">skillful blogs</span> on typing, computers, and useful software.
                </>
              ) : (
                activeSlide.title
              )}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">{activeSlide.description}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href={activeSlide.ctaHref}
                className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                {activeSlide.ctaLabel}
              </Link>
            </div>
          </div>
          <div className={`${isLottieOnLeft ? "lg:order-1" : "lg:order-2"} relative transition-all duration-500`}>
            <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-orange/20 via-transparent to-sky/20 blur-3xl" />
            <LottiePlayer animationData={animationData} className="relative mx-auto max-h-[420px]" />
          </div>
        </div>
        <div className="mt-6 flex items-center gap-2">
          {HERO_SLIDES.map((_, slideIndex) => (
            <button
              key={slideIndex}
              type="button"
              onClick={() => setActiveSlideIndex(slideIndex)}
              className={`h-2.5 rounded-full transition-all ${
                slideIndex === activeSlideIndex ? "w-8 bg-orange" : "w-2.5 bg-slate-300 hover:bg-slate-400"
              }`}
              aria-label={`Go to hero slide ${slideIndex + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
