import Link from "next/link";
import animationData from "@/public/lottie/typing-hero.json";
import { LottiePlayer } from "@/components/lottie-player";

export function Hero() {
  return (
    <section className="page-shell py-10 sm:py-16">
      <div className="section-card grid items-center gap-8 overflow-hidden p-8 lg:grid-cols-[1.15fr_0.85fr] lg:p-12">
        <div className="relative z-10">
          <span className="inline-flex rounded-full bg-orange/10 px-4 py-2 text-sm font-semibold text-orange">
            Built for writers, typists, and tech storytellers
          </span>
          <h1 className="mt-6 max-w-3xl font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl lg:text-6xl">
            Publish <span className="gradient-text">skillful blogs</span> on typing, computers, and useful software.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            Launch a community-first blogging platform where anyone can register, share tutorials, publish reviews,
            and build a profile around writing and digital productivity.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/register"
              className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Start Writing
            </Link>
            {/* <Link
              href="/blog/build-faster-typing-habits"
              className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-orange hover:text-orange"
            >
              Explore Featured Post
            </Link> */}
          </div>
        </div>
        <div className="relative">
          <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-orange/20 via-transparent to-sky/20 blur-3xl" />
          <LottiePlayer animationData={animationData} className="relative mx-auto max-h-[420px]" />
        </div>
      </div>
    </section>
  );
}
