import Link from "next/link";
import { Instagram, Keyboard, Linkedin, Newspaper, Twitter } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="bg-white/70">
      <div className="page-shell grid gap-8 py-12 md:grid-cols-3">
        <div>
          <h3 className="font-display text-2xl font-semibold text-ink">OrangeType Blogs</h3>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            A modern publishing platform for typing, software, computers, and practical digital work.
          </p>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            Practice typing and build speed on{" "}
            <a
              href="https://orangetype.in"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-orange transition hover:text-ink"
            >
              orangetype.in
            </a>
            , then explore articles, guides, and creator stories here on OrangeType Blogs.
          </p>
        </div>
        <div className="space-y-3 text-sm flex flex-col text-slate-600">
          <p className="font-semibold text-ink">Explore</p>
          <Link href="/">Home</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms">Terms</Link>
        </div>
        <div className="space-y-3 text-sm text-slate-600">
          <p className="font-semibold text-ink">OrangeType Ecosystem</p>
          <a
            href="https://orangetype.in"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 font-semibold text-ink transition hover:border-orange hover:text-orange"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange/10 text-orange">
              <Keyboard className="h-4 w-4" />
            </span>
            <span>orangetype.in <span className="font-normal text-slate-500">(Typing Platform)</span></span>
          </a>
          <a
            href="https://blogs.orangetype.in"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 font-semibold text-ink transition hover:border-orange hover:text-orange"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange/10 text-orange">
              <Newspaper className="h-4 w-4" />
            </span>
            <span>blogs.orangetype.in <span className="font-normal text-slate-500">(Publishing Platform)</span></span>
          </a>
          <div className="pt-3">
            <p className="font-semibold text-ink">Follow</p>
            <div className="mt-3 flex items-center gap-3">
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-orange hover:text-orange"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-orange hover:text-orange"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-orange hover:text-orange"
              >
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>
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
