import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { Logo } from "./branding/logo";

function LinkedInBrandIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
      <path fill="#0A66C2" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V8.98h3.42v1.57h.05c.48-.9 1.64-1.85 3.37-1.85 3.61 0 4.27 2.37 4.27 5.46v6.29ZM5.32 7.41a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13Zm1.78 13.04H3.54V8.98H7.1v11.47Z" />
    </svg>
  );
}

function XBrandIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]">
      <path fill="#000000" d="M18.9 2H22l-6.77 7.74L23.2 22h-6.24l-4.89-6.39L6.48 22H3.36l7.26-8.3L2.97 2h6.4l4.42 5.84L18.9 2Zm-1.1 17.84h1.73L8.43 4.05H6.58L17.8 19.84Z" />
    </svg>
  );
}

function InstagramBrandIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6">
      <defs>
        <linearGradient id="instagram-footer-gradient" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFDC80" />
          <stop offset="0.32" stopColor="#F77737" />
          <stop offset="0.62" stopColor="#E1306C" />
          <stop offset="1" stopColor="#833AB4" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="22" height="22" rx="6" fill="url(#instagram-footer-gradient)" />
      <circle cx="12" cy="12" r="4.25" fill="none" stroke="white" strokeWidth="1.8" />
      <circle cx="17.6" cy="6.5" r="1.15" fill="white" />
      <rect x="4.25" y="4.25" width="15.5" height="15.5" rx="4.5" fill="none" stroke="white" strokeWidth="1.6" />
    </svg>
  );
}

const footerGroups = [
  {
    label: "Read",
    links: [
      { label: "For you", href: "/for-you" },
      { label: "Latest stories", href: "/latest-posts" },
      { label: "Explore topics", href: "/topics" },
      { label: "Most read", href: "/most-viewed-posts" },
      { label: "Writers", href: "/authors" },
      { label: "Search", href: "/search" },
    ],
  },
  {
    label: "Create",
    links: [
      { label: "Write a story", href: "/write" },
      { label: "Your workspace", href: "/profile" },
      { label: "Account settings", href: "/account-settings" },
      { label: "Notifications", href: "/notifications" },
    ],
  },
  {
    label: "Information",
    links: [
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy-policy" },
      { label: "Service status", href: "/status" },
      { label: "Contact", href: "mailto:hello@orangetype.in" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-[#f2eee8] text-stone-900">
      <div className="page-shell py-12 sm:py-16">
        <div className="flex flex-col justify-between gap-8 pb-10 lg:flex-row lg:items-end">
          <div>
            <Link href="/" aria-label="OrangeType Blogs home" className="inline-flex items-center gap-3">
              <Logo className="h-8 w-auto" />
              <span className="font-display text-2xl text-orange-700">Blogs</span>
            </Link>
            <p className="mt-5 max-w-lg font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-stone-950 sm:text-4xl">
              Every worthwhile idea deserves a thoughtful place to live.
            </p>
          </div>
          <p className="max-w-sm text-sm leading-6 text-stone-600">
            A publishing community for people sharing knowledge, experience, creativity, and independent perspectives.
          </p>
        </div>

        <div className="grid gap-10 pb-14 pt-4 sm:grid-cols-2 lg:grid-cols-[1.25fr_repeat(3,0.75fr)] lg:gap-12">
          <div>
            <p className="text-sm font-semibold text-stone-950">Follow OrangeType</p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-stone-600">New stories, writers, and practical ideas from the community.</p>
            <div className="mt-5 flex items-center gap-5">
              <a href={siteConfig.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="OrangeType on LinkedIn" className="transition-opacity hover:opacity-70"><LinkedInBrandIcon /></a>
              <a href={siteConfig.links.twitter} target="_blank" rel="noopener noreferrer" aria-label="OrangeType on X" className="transition-opacity hover:opacity-70"><XBrandIcon /></a>
              <a href={siteConfig.links.instagram} target="_blank" rel="noopener noreferrer" aria-label="OrangeType on Instagram" className="transition-opacity hover:opacity-70"><InstagramBrandIcon /></a>
            </div>
          </div>

          {footerGroups.map((group) => (
            <nav key={group.label} aria-label={`${group.label} links`}>
              <p className="text-sm font-semibold text-stone-950">{group.label}</p>
              <ul className="mt-4 space-y-3 text-sm text-stone-600">
                {group.links.map((link) => (
                  <li key={link.href}><Link href={link.href} className="transition-colors hover:text-orange-700">{link.label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col gap-4 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} OrangeType Blogs</p>
          <p>
            Designed and developed by{" "}
            <a href={siteConfig.author.website} target="_blank" rel="noopener noreferrer" className="font-semibold text-stone-800 hover:text-orange-700">
              {siteConfig.author.name} ↗
            </a>
          </p>
          <div className="flex items-center gap-5">
            <a href="/rss.xml" target="_blank" rel="noopener noreferrer" className="hover:text-orange-700">RSS</a>
            <Link href="/sitemap" className="hover:text-orange-700">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
