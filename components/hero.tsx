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
    <section className="page-shell py-10 sm:py-16">
      <div className="section-card relative overflow-hidden p-5 sm:p-8 lg:p-12">

        <div className="flex items-center max-md:flex-col-reverse gap-8">

          {/* LOTTIE SIDE */}
          <div
            className={`flex w-[40%] flex-col items-center justify-center ${isEven ? "lg:order-1" : "lg:order-2"
              }`}
          >
            <div className="relative w-full max-md:h-[200px] max-w-[400px] h-[280px]">
              {HERO_SLIDES.map((slide, index) => (
                <div
                  key={index}
                  className={`absolute inset-0 transition-all duration-500
                    ${index === activeSlideIndex
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-95 pointer-events-none"
                    }
                  `}
                >
                  <LottiePlayer
                    animationData={slide.animationData}
                    className="w-full h-full"
                  />
                </div>
              ))}
            </div>

            {/* DOTS UNDER LOTTIE */}
            <div className="mt-4 flex items-center gap-2">
              {HERO_SLIDES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveSlideIndex(i)}
                  className={`h-2.5 rounded-full transition-all
                    ${i === activeSlideIndex
                      ? "w-8 bg-orange"
                      : "w-2.5 bg-slate-300 hover:bg-slate-400"
                    }
                  `}
                />
              ))}
            </div>
          </div>

          {/* TEXT SIDE */}
          <div
            className={`relative w-[60%] max-md:w-full ${isEven ? "lg:order-2" : "lg:order-1"
              }`}
          >
            {HERO_SLIDES.map((slide, index) => {
              const isActive = index === activeSlideIndex;

              return (
                <div
                  key={index}
                  className={`transition-all duration-500 ease-in-out
          ${isActive
                      ? "relative opacity-100 translate-y-0"
                      : "absolute inset-0 opacity-0 translate-y-6 pointer-events-none"
                    }
        `}
                >
                  <span className="inline-flex rounded-full bg-orange/10 px-4 py-2 text-sm font-semibold text-orange">
                    {slide.badge}
                  </span>

                  <h1 className="mt-5 max-w-3xl font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight text-ink">
                    {slide.title}
                  </h1>

                  <p className="mt-4 max-w-2xl text-lg text-slate-600 leading-7">
                    {slide.description}
                  </p>

                  <div className="mt-6">
                    <Link
                      href={slide.ctaHref}
                      className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800"
                    >
                      {slide.ctaLabel}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
}