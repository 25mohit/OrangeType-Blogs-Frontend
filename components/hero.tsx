import Link from "next/link";
import { HeroAnimation } from "@/components/hero-animation";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-16 pb-12 sm:pt-24 sm:pb-20">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(45rem_50rem_at_top,theme(colors.orange.100),transparent)] opacity-40" />
      <div className="absolute inset-y-0 right-1/2 -z-10 mr-16 w-[200%] origin-bottom-left skew-x-[-30deg] bg-white shadow-xl shadow-orange-600/10 ring-1 ring-orange-50" />

      <div className="page-shell">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <div className="relative z-10">
                  <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-orange-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-orange-600" />
                    Built for writers, typists, and tech storytellers
                  </div>

                  <h1 className="mt-8 font-display text-5xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-6xl xl:text-7xl">
                    Publish practical stories about <span className="gradient-text">typing and technology.</span>
                  </h1>

                  <p className="mt-8 max-w-xl text-lg leading-relaxed text-slate-600">
                    Share tutorials, software reviews, productivity ideas, and lessons learned with a community that values useful writing.
                  </p>

                  <div className="mt-10 flex flex-wrap gap-4">
                    <Link
                      href="/register"
                      className="group max-sm:px-4 max-sm:py-3 max-sm:text-xs relative inline-flex items-center justify-center rounded-full bg-slate-950 px-8 py-4 text-sm font-bold text-white transition-all hover:bg-slate-800 hover:shadow-2xl hover:shadow-slate-900/20"
                    >
                      Start Writing
                      <svg className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </Link>
                    <Link
                      href="/latest-posts"
                      className="inline-flex  max-sm:px-4 max-sm:py-3 max-sm:text-xs items-center justify-center rounded-full border border-slate-200 bg-white px-8 py-4 text-sm font-bold text-slate-900 transition-all hover:bg-slate-50"
                    >
                      Explore Community
                    </Link>
                  </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="absolute inset-0 bg-gradient-to-tr from-orange-200 to-rose-200 blur-3xl opacity-30" />
            <div className="relative aspect-square overflow-hidden rounded-[2.5rem] border-8 border-white bg-slate-100 shadow-2xl">
              <div className="absolute inset-0 flex items-center justify-center p-12">
                <HeroAnimation />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
