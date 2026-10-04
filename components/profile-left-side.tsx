"use client";

import Link from "next/link";
import { Dribbble, Github, Gitlab, Globe, Instagram, Linkedin, Twitter } from "lucide-react";

interface ProfileLeftSideProps {
  data: {
    user: {
      name: string;
      publicId: string;
      bio?: string;
      socialLinks?: {
        linkedin?: string;
        twitter?: string;
        instagram?: string;
        github?: string;
        gitlab?: string;
        medium?: string;
        behance?: string;
        dribbble?: string;
        website?: string;
      };
    };
    stats: {
      drafts?: number;
      scheduled?: number;
      published?: number;
      inactive?: number;
      totalViews: number;
      followers: number;
      following: number;
    };
  } | null;
}

export default function ProfileLeftSide({ data }: ProfileLeftSideProps) {
  if (!data) return null;

  return (
    <aside className="static-card max-sm:p-0 max-sm:rounded-none max-sm:border-none p-8 lg:sticky lg:top-28 lg:self-start">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand/15 font-display text-2xl font-semibold text-brand">
        {data.user.name.slice(0, 2).toUpperCase()}
      </div>
      <h1 className="mt-5 font-display text-4xl font-semibold text-ink">{data.user.name}</h1>
      <p className="mt-2 text-sm font-medium text-slate-500">Public ID: {data.user.publicId}</p>
      <p className="mt-4 text-sm leading-relaxed text-slate-600">
        {data.user.bio || "Update your bio from account settings."}
      </p>

      {data.user.socialLinks && (
        <div className="mt-6 flex flex-wrap gap-3">
          {data.user.socialLinks.linkedin && (
            <Link href={data.user.socialLinks.linkedin} target="_blank" className="text-slate-400 hover:text-brand transition-colors">
              <Linkedin className="h-5 w-5" />
            </Link>
          )}
          {data.user.socialLinks.twitter && (
            <Link href={data.user.socialLinks.twitter} target="_blank" className="text-slate-400 hover:text-brand transition-colors">
              <Twitter className="h-5 w-5" />
            </Link>
          )}
          {data.user.socialLinks.instagram && (
            <Link href={data.user.socialLinks.instagram} target="_blank" className="text-slate-400 hover:text-brand transition-colors">
              <Instagram className="h-5 w-5" />
            </Link>
          )}
          {data.user.socialLinks.github && (
            <Link href={data.user.socialLinks.github} target="_blank" className="text-slate-400 hover:text-brand transition-colors">
              <Github className="h-5 w-5" />
            </Link>
          )}
          {data.user.socialLinks.gitlab && (
            <Link href={data.user.socialLinks.gitlab} target="_blank" className="text-slate-400 hover:text-brand transition-colors">
              <Gitlab className="h-5 w-5" />
            </Link>
          )}
          {data.user.socialLinks.medium && (
            <Link href={data.user.socialLinks.medium} target="_blank" className="text-slate-400 hover:text-brand transition-colors">
              <div className="h-5 w-5 flex items-center justify-center font-bold text-[10px] border border-slate-400 rounded-sm">M</div>
            </Link>
          )}
          {data.user.socialLinks.behance && (
            <Link href={data.user.socialLinks.behance} target="_blank" className="text-slate-400 hover:text-brand transition-colors">
              <div className="h-5 w-5 flex items-center justify-center font-bold text-[10px] border border-slate-400 rounded-sm">Bē</div>
            </Link>
          )}
          {data.user.socialLinks.dribbble && (
            <Link href={data.user.socialLinks.dribbble} target="_blank" className="text-slate-400 hover:text-brand transition-colors">
              <Dribbble className="h-5 w-5" />
            </Link>
          )}
          {data.user.socialLinks.website && (
            <Link href={data.user.socialLinks.website} target="_blank" className="text-slate-400 hover:text-brand transition-colors">
              <Globe className="h-5 w-5" />
            </Link>
          )}
        </div>
      )}

      <div className="mt-8 grid grid-cols-2 gap-3">
        {[
          { label: "Drafts", value: data.stats.drafts },
          { label: "Scheduled", value: data.stats.scheduled },
          { label: "Published", value: data.stats.published },
          { label: "Inactive", value: data.stats.inactive },
          { label: "Views", value: (data.stats.totalViews || 0).toLocaleString() },
          { label: "Followers", value: (data.stats.followers || 0).toLocaleString() },
          { label: "Following", value: (data.stats.following || 0).toLocaleString() },
        ].map((stat) => (
          <div key={stat.label} className={`rounded-2xl border border-slate-100 bg-slate-50/50 p-3 ${stat.label === "Following" ? "col-span-2" : ""}`}>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{stat.label}</p>
            <p className="mt-1 font-display text-base font-bold text-slate-900 leading-none">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <Link
          href={`/u/${data.user.publicId}`}
          className="flex items-center justify-center rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
        >
          View as Public
        </Link>
        <Link
          href="/account-settings"
          className="flex items-center justify-center rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand"
        >
          Account Settings
        </Link>
      </div>
    </aside>
  );
}
