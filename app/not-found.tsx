import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFoundPage() {
  return (
    <section className="page-shell py-16 sm:py-24">
      <div className="section-card mx-auto max-w-3xl overflow-hidden p-8 text-center sm:p-12">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange/10 text-orange">
          <SearchX className="h-10 w-10" />
        </div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.24em] text-orange">404 Error</p>
        <h1 className="mt-4 font-display text-4xl font-semibold text-ink sm:text-5xl">
          The page you&apos;re looking for does not exist
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-600">
          The link may be outdated, the article may have been removed, or the address may have been typed incorrectly.
          You can head back to the homepage or continue exploring OrangeType Blogs from the main sections below.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/"
            className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Go to Homepage
          </Link>
          <Link
            href="/write"
            className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-orange hover:text-orange"
          >
            Write a Blog
          </Link>
        </div>
        <div className="mt-10 grid gap-4 text-left sm:grid-cols-3">
          <Link href="/profile" className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 transition hover:border-orange">
            <p className="text-sm font-semibold text-ink">Profile</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">View author profiles and published content.</p>
          </Link>
          <Link href="/privacy-policy" className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 transition hover:border-orange">
            <p className="text-sm font-semibold text-ink">Privacy Policy</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">Read how platform data and content are handled.</p>
          </Link>
          <Link href="/terms" className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 transition hover:border-orange">
            <p className="text-sm font-semibold text-ink">Terms</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">Review the rules for accounts and publishing.</p>
          </Link>
        </div>
      </div>
    </section>
  );
}
