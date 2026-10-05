"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Settings2 } from "lucide-react";
import type { ProfileResponse } from "@/lib/types";
import { SocialBrandIcon, type SocialNetwork } from "@/components/social-brand-icon";
import { formatPublishedDate } from "@/lib/format-date";

interface ProfileLeftSideProps {
  data: ProfileResponse;
}

export default function ProfileLeftSide({ data }: ProfileLeftSideProps) {
  const socialLinks = data.user.socialLinks;
  const stats = [
    { label: "Published", value: data.stats.published || 0 },
    { label: "Drafts", value: data.stats.drafts || 0 },
    { label: "Total views", value: (data.stats.totalViews || 0).toLocaleString() },
    { label: "Followers", value: (data.stats.followers || 0).toLocaleString() },
    { label: "Following", value: (data.stats.following || 0).toLocaleString() },
  ];
  const socialItems = ([
    { href: socialLinks?.linkedin, label: "LinkedIn", network: "linkedin" },
    { href: socialLinks?.twitter, label: "X", network: "twitter" },
    { href: socialLinks?.instagram, label: "Instagram", network: "instagram" },
    { href: socialLinks?.github, label: "GitHub", network: "github" },
    { href: socialLinks?.gitlab, label: "GitLab", network: "gitlab" },
    { href: socialLinks?.medium, label: "Medium", network: "medium" },
    { href: socialLinks?.behance, label: "Behance", network: "behance" },
    { href: socialLinks?.dribbble, label: "Dribbble", network: "dribbble" },
    { href: socialLinks?.website, label: "Website", network: "website" },
  ] satisfies Array<{ href: string | undefined; label: string; network: SocialNetwork }>).filter(
    (item) => Boolean(item.href),
  );

  return (
    <div className="page-shell py-12 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="flex min-w-0 flex-col gap-6 sm:flex-row sm:items-center">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full bg-orange-500 text-white ring-4 ring-white/10">
            {data.user.avatar ? (
              <Image src={data.user.avatar} alt="" fill sizes="96px" className="object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center font-display text-3xl font-bold">
                {data.user.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-orange-400">Writer workspace</p>
            <h1 className="mt-2 pb-1 font-display text-4xl font-bold leading-[1.15] tracking-tight text-white sm:text-5xl">{data.user.name}</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-stone-300">
              {data.user.bio || "Add a short bio so readers know who is behind the stories."}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 text-sm text-stone-400">
              <span>blogs.orangetype.in/u/{data.user.publicId}</span>
              <span>
                Writing since <time dateTime={data.user.createdAt}>{formatPublishedDate(data.user.createdAt)}</time>
              </span>
              {socialItems.length > 0 && (
                <span className="flex items-center gap-3">
                  {socialItems.map(({ href, label, network }) => (
                    <Link key={label} href={href as string} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white transition-opacity hover:opacity-75">
                      <SocialBrandIcon network={network} className="h-4 w-4" />
                    </Link>
                  ))}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <Link href={`/u/${data.user.publicId}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-orange-500 px-5 text-sm font-bold text-white transition-colors hover:bg-orange-400">
            View public profile <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link href="/account-settings" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/10 px-5 text-sm font-bold text-white transition-colors hover:bg-white/15">
            <Settings2 className="h-4 w-4" /> Settings
          </Link>
        </div>
      </div>
      <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-7 pt-8 sm:grid-cols-5">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dd className="font-display text-2xl font-bold text-white sm:text-3xl">{stat.value}</dd>
            <dt className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-stone-500">{stat.label}</dt>
          </div>
        ))}
      </dl>
    </div>
  );
}
