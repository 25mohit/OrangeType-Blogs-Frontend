import Link from "next/link";

export function Newsletter() {
  return (
    <section className="page-shell my-12 sm:my-24">
      <div className="relative overflow-hidden rounded-[2.5rem] sm:rounded-[3rem] orange-gradient p-8 py-12 sm:p-20 text-white">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-64 w-64 rounded-full bg-black/10 blur-3xl" />
        
        <div className="relative z-10 mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Have something useful to share?
          </h2>
          <p className="mt-4 text-base text-white/80 sm:mt-6 sm:text-lg">
            Build your writer profile and publish practical guides, software reviews, and lessons from your typing journey.
          </p>
          
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:mt-10 sm:flex-row sm:gap-4">
            <Link href="/register" className="w-full rounded-full bg-white px-8 py-3.5 text-center text-sm font-bold text-orange-600 transition hover:bg-orange-50 sm:w-auto sm:py-4">
              Create your account
            </Link>
            <Link href="/latest-posts" className="w-full rounded-full border border-white/40 bg-white/10 px-8 py-3.5 text-center text-sm font-bold text-white transition hover:bg-white/20 sm:w-auto sm:py-4">
              Explore community stories
            </Link>
          </div>
          
          <p className="mt-6 text-sm text-white/60">
            Free to join. Publish when you are ready.
          </p>
        </div>
      </div>
    </section>
  );
}
