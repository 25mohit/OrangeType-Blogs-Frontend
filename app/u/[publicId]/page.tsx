import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicProfile } from "@/lib/api";
import { PublicWriterProfileSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import { buildPublicWriterMetadata } from "@/lib/seo-metadata";
import Link from "next/link";
import { PublicFollowButton } from "@/components/public-follow-button";
import PublicProfileBlogs from "@/components/public-profile-blogs";
import { SocialBrandIcon, type SocialNetwork } from "@/components/social-brand-icon";
import { Suspense } from "react";
import { formatPublishedDate, formatPublishedDateTime } from "@/lib/format-date";
import { Avatar } from "@/components/avatar";

const socialNetworks: Array<{ key: SocialNetwork; label: string }> = [
  { key: "linkedin", label: "LinkedIn" },
  { key: "twitter", label: "X" },
  { key: "instagram", label: "Instagram" },
  { key: "github", label: "GitHub" },
  { key: "gitlab", label: "GitLab" },
  { key: "medium", label: "Medium" },
  { key: "behance", label: "Behance" },
  { key: "dribbble", label: "Dribbble" },
  { key: "website", label: "Personal website" },
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ publicId: string }>;
}): Promise<Metadata> {
  const { publicId } = await params;
  const profile = await getPublicProfile(publicId);
  if (!profile) {
    return {
      title: "Writer profile",
      robots: { index: false, follow: true },
    };
  }
  const bio = profile.user.bio?.trim();
  const description =
    bio && bio.length > 0
      ? `${profile.user.name} on OrangeType Blogs: ${bio.slice(0, 155)}${bio.length > 155 ? "…" : ""}`
      : `Read published stories, explore interests, and learn more about ${profile.user.name} on OrangeType Blogs.`;
  return buildPublicWriterMetadata({
    publicId,
    name: profile.user.name,
    description,
  });
}

export default async function PublicProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ publicId: string }>;
  searchParams: Promise<{ page?: string; category?: string; limit?: string }>;
}) {
  const { publicId } = await params;
  const query = await searchParams;
  const requestedPage = Math.max(1, Number.parseInt(query.page || "1", 10) || 1);
  const requestedLimit = Math.min(50, Math.max(1, Number.parseInt(query.limit || "9", 10) || 9));
  const requestedCategory = String(query.category || "").trim();
  const profile = await getPublicProfile(publicId, {
    page: requestedPage,
    limit: requestedLimit,
    category: requestedCategory || undefined,
  });

  if (!profile) {
    notFound();
  }

  const profileStats = [
    { label: "Stories", value: profile.stats.published, formattedValue: String(profile.stats.published) },
    { label: "Views", value: profile.stats.totalViews, formattedValue: profile.stats.totalViews.toLocaleString() }
  ].filter((stat) => stat.value > 0);

  return (
    <section>
      <div className="bg-[#f3eee7] py-12 sm:py-16">
        <div className="page-shell">
        <p className="text-sm font-semibold text-orange-700">Writer profile</p>
        <div className="mt-5 grid gap-6 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-start">
          <Avatar src={profile.user.avatar} name={profile.user.name} className="h-24 w-24 bg-orange-100 shadow-[0_12px_30px_rgba(28,25,23,0.12)] sm:h-28 sm:w-28" fallbackClassName="bg-orange-100 text-3xl text-orange-800" />
          <div className="min-w-0">
            <h1 className="font-display text-5xl font-bold tracking-[-0.03em] text-stone-950 sm:text-6xl">{profile.user.name}</h1>
            <p className={`mt-4 max-w-2xl text-lg leading-8 text-stone-600 ${profile.user.bio ? '' : 'italic'}`}>
              {profile.user.bio || "This writer hasn't added a public bio yet."}
            </p>
            <p className="mt-3 text-sm font-medium text-stone-500">
              Writing since <time dateTime={profile.user.createdAt} title={`Writing since ${formatPublishedDateTime(profile.user.createdAt)}`}>{formatPublishedDate(profile.user.createdAt)}</time>
            </p>
            {profile.user.socialLinks && (
              <div className="mt-6 flex flex-wrap items-center gap-4">
                {socialNetworks.map(({ key, label }) => {
                  const href = profile.user.socialLinks?.[key];
                  if (!href) return null;

                  return (
                    <Link key={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="inline-flex items-center transition-opacity hover:opacity-65">
                      <SocialBrandIcon network={key} className="h-5 w-5" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
          <div className="rounded-3xl bg-white/70 p-5 shadow-[0_12px_34px_rgba(28,25,23,0.07)]">
            {profileStats.length > 0 && (
              <div className="grid min-w-[220px] grid-cols-2 gap-6 text-sm text-stone-500">
                {profileStats.map((stat) => <p key={stat.label}><span className="block font-display text-3xl font-bold text-stone-950">{stat.formattedValue}</span>{stat.label}</p>)}
              </div>
            )}
            <div className={profileStats.length > 0 ? "mt-5" : ""}>
            <PublicFollowButton publicId={profile.user.publicId} initialFollowers={profile.stats.followers} />
            </div>
          </div>
        </div>
        </div>
      </div>

      <div className="page-shell"><Suspense fallback={<div className="my-12 min-h-[400px] animate-pulse rounded-3xl bg-stone-100" />}>
        <PublicProfileBlogs
          initialPosts={profile.posts}
          initialPagination={profile.pagination || { page: 1, totalPages: 1, totalPosts: profile.posts.length, limit: requestedLimit }}
          availableCategories={profile.availableCategories || []}
          publicId={publicId}
          writerName={profile.user.name}
          initialCategory={requestedCategory}
        />
      </Suspense></div>
      <PublicWriterProfileSrOnlySupplement writerName={profile.user.name} />
    </section>
  );
}
