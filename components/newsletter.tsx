import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Newsletter() {
  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="page-shell">
        <div className="cta-gradient-flow relative isolate overflow-hidden rounded-2xl px-7 py-12 text-white sm:px-12 sm:py-16 lg:px-16">
          <div aria-hidden="true" className="absolute -right-10 -top-24 -z-10 font-display text-[14rem] font-bold leading-none text-white/[0.08] sm:right-4 sm:text-[20rem]">O</div>
          <div aria-hidden="true" className="absolute inset-y-0 right-[31%] hidden w-px rotate-[18deg] bg-white/25 lg:block" />

          <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto] lg:gap-20">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold text-white/80">There is room for your point of view.</p>
              <h2 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-6xl">Put the useful thing you learned into words.</h2>
              <p className="mt-5 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">Draft privately, publish when it feels ready, and let the right readers find it.</p>
            </div>

            <div className="relative flex min-w-56 flex-col items-start lg:items-end">
              <Link href="/write" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-stone-950 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-stone-800">
                Write your first story <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <p className="mt-4 text-sm text-white/75">New here? <Link href="/register" className="font-semibold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white">Create a free account</Link></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
