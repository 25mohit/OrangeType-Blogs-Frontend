import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="bg-white/70">
      <div className="page-shell grid gap-8 py-12 md:grid-cols-3">
        <div>
          <h3 className="font-display text-2xl font-semibold text-ink">OrangeType Blogs</h3>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            A modern publishing platform for typing, software, computers, and practical digital work.
          </p>
        </div>
        <div className="space-y-3 text-sm flex flex-col text-slate-600">
          <p className="font-semibold text-ink">Explore</p>
          <Link href="/">Home</Link>
          <Link href="/products/orangetype-mechanical-keyboard">Product Detail</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms">Terms</Link>
        </div>
        <div className="space-y-3 text-sm text-slate-600">
          <p className="font-semibold text-ink">Deployment target</p>
          <p>Frontend is prepared for `blogs.orangetype.in`.</p>
          <p>Backend is ready for a separate Node deployment with MongoDB.</p>
        </div>
      </div>
      <div className="py-5 text-center text-sm text-slate-600">
        Developed by{" "}
        <a
          href="https://whiteunicorn.in"
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-orange transition hover:text-ink"
        >
          WhiteUnicorn
        </a>
      </div>
    </footer>
  );
}
