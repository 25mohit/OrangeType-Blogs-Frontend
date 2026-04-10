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
  lottieSide: "left" | "right";
  animationData: object;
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
    animationData: publishHeroAnimation,
  },
  {
    badge: "Level up your typing journey",
    title: "Share your tips, progress  with the OrangeType community.",
    description:
      "Write practical guides, explainers, and setup stories that help other learners improve speed, consistency, and confidence every day with OrangeType Blogs.",
    ctaHref: "/write",
    ctaLabel: "Write a Blog",
    lottieSide: "left",
    animationData: sharingHeroAnimation,
  },
  {
    badge: "From practice to publishing",
    title: "Turn everyday typing wins into blog readers remember.",
    description:
      "Create posts around keyboard practice, software tools, and productivity techniques, then build your public profile as a focused creator.",
    ctaHref: "/latest-posts",
    ctaLabel: "Explore Blogs",
    lottieSide: "right",
    animationData: typingHeroAnimation,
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
  const gridCols = isLottieOnLeft
    ? "lg:grid-cols-[40%_60%]"
    : "lg:grid-cols-[60%_40%]";
  return (
    <section className="page-shell py-10 sm:py-16">
      <div className="section-card overflow-hidden p-5 sm:p-8  lg:p-12">
        <div className={`grid h-auto items-start gap-6 sm:gap-8 lg:h-full lg:items-center ${gridCols}`}>
          <div
            className={`${isLottieOnLeft ? "lg:order-2" : "lg:order-1"
              } relative z-10 flex h-full flex-col justify-start transition-all duration-500 lg:justify-center`}
          >
            <span className="inline-flex rounded-full w-fit bg-orange/10 px-4 py-2 text-sm font-semibold text-orange">
              {activeSlide.badge}
            </span>
            <h1 className="mt-5 max-w-3xl font-display text-[2.45rem] font-semibold leading-[1.05] text-ink sm:mt-6 sm:text-5xl lg:min-h-[16rem] lg:text-6xl">
              {activeSlide.title}
            </h1>
            <p className="mt-4 max-w-2xl text-[1.03rem] leading-8 text-slate-600 sm:mt-5 sm:text-lg">{activeSlide.description}</p>
            <div className="mt-6 flex flex-wrap gap-4 sm:mt-8">
              <Link
                href={activeSlide.ctaHref}
                className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                {activeSlide.ctaLabel}
              </Link>
            </div>
          </div>
          <div
            className={`${isLottieOnLeft ? "lg:order-1" : "lg:order-2"} relative flex items-center justify-center transition-all duration-500`}
          >
            <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-orange/20 via-transparent to-sky/20 blur-3xl" />
            <div className="relative mx-auto h-48 w-full max-w-[30rem] sm:h-64 lg:h-[26rem] lg:max-w-[30rem]">
              <LottiePlayer animationData={activeSlide.animationData} className="h-full w-full" />
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 sm:mt-6">
          {HERO_SLIDES.map((_, slideIndex) => (
            <button
              key={slideIndex}
              type="button"
              onClick={() => setActiveSlideIndex(slideIndex)}
              className={`h-2.5 rounded-full transition-all ${slideIndex === activeSlideIndex ? "w-8 bg-orange" : "w-2.5 bg-slate-300 hover:bg-slate-400"
                }`}
              aria-label={`Go to hero slide ${slideIndex + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
