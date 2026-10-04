import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicProfile } from "@/lib/api";
import { PublicWriterProfileSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import { buildPublicWriterMetadata } from "@/lib/seo-metadata";
import { Dribbble, Github, Gitlab, Globe, Instagram, Linkedin, Twitter } from "lucide-react";
import Link from "next/link";
import { PublicFollowButton } from "@/components/public-follow-button";
import PublicProfileBlogs from "@/components/public-profile-blogs";
import { Suspense } from "react";
import Image from "next/image";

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
      : `Read published articles, view counts, and bio for ${profile.user.name} on OrangeType Blogs — typing, software, and productivity writing.`;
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
  searchParams: Promise<{ page?: string; category?: string }>;
}) {
  const { publicId } = await params;
  const query = await searchParams;
  const requestedPage = Math.max(1, Number.parseInt(query.page || "1", 10) || 1);
  const requestedCategory = String(query.category || "").trim();
  const profile = await getPublicProfile(publicId, {
    page: requestedPage,
    limit: 9,
    category: requestedCategory || undefined,
  });

  if (!profile) {
    notFound();
  }

  return (
    <section>
      <div className="bg-[#f3eee7] py-12 sm:py-16">
        <div className="page-shell">
        <p className="text-sm font-semibold text-orange-700">Writer profile</p>
        <div className="mt-5 grid gap-6 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-start">
          {profile.user.avatar ? <Image src={profile.user.avatar} alt="" width={112} height={112} className="h-24 w-24 rounded-full object-cover shadow-[0_12px_30px_rgba(28,25,23,0.12)] sm:h-28 sm:w-28" /> : <span className="flex h-24 w-24 items-center justify-center rounded-full bg-orange-100 font-display text-3xl font-bold text-orange-800 sm:h-28 sm:w-28">{profile.user.name.slice(0, 2).toUpperCase()}</span>}
          <div className="min-w-0">
            <h1 className="font-display text-5xl font-bold tracking-[-0.03em] text-stone-950 sm:text-6xl">{profile.user.name}</h1>
            <p className={`mt-4 max-w-2xl text-lg leading-8 text-stone-600 ${profile.user.bio ? '' : 'italic'}`}>
              {profile.user.bio || "This writer hasn't added a public bio yet."}
            </p>
            {profile.user.socialLinks && (
              <div className="mt-6 flex flex-wrap gap-4">
                {profile.user.socialLinks.linkedin && (
                  <Link href={profile.user.socialLinks.linkedin} target="_blank" className="text-slate-400 hover:text-orange-600 transition-colors">
                    <Linkedin className="h-5 w-5" />
                  </Link>
                )}
                {profile.user.socialLinks.twitter && (
                  <Link href={profile.user.socialLinks.twitter} target="_blank" className="text-slate-400 hover:text-orange-600 transition-colors">
                    <Twitter className="h-5 w-5" />
                  </Link>
                )}
                {profile.user.socialLinks.instagram && (
                  <Link href={profile.user.socialLinks.instagram} target="_blank" className="text-slate-400 hover:text-orange-600 transition-colors">
                    <Instagram className="h-5 w-5" />
                  </Link>
                )}
                {profile.user.socialLinks.github && (
                  <Link href={profile.user.socialLinks.github} target="_blank" className="text-slate-400 hover:text-orange-600 transition-colors">
                    <Github className="h-5 w-5" />
                  </Link>
                )}
                {profile.user.socialLinks.gitlab && (
                  <Link href={profile.user.socialLinks.gitlab} target="_blank" className="text-slate-400 hover:text-orange-600 transition-colors">
                    <Gitlab className="h-5 w-5" />
                  </Link>
                )}
                {profile.user.socialLinks.medium && (
                  <Link href={profile.user.socialLinks.medium} target="_blank" className="text-slate-400 hover:text-orange-600 transition-colors">
                    <div className="flex h-5 w-5 items-center justify-center text-[10px] font-bold">M</div>
                  </Link>
                )}
                {profile.user.socialLinks.behance && (
                  <Link href={profile.user.socialLinks.behance} target="_blank" className="text-slate-400 hover:text-orange-600 transition-colors">
                    <div className="flex h-5 w-5 items-center justify-center text-[10px] font-bold">Bē</div>
                  </Link>
                )}
                {profile.user.socialLinks.dribbble && (
                  <Link href={profile.user.socialLinks.dribbble} target="_blank" className="text-slate-400 hover:text-orange-600 transition-colors">
                    <Dribbble className="h-5 w-5" />
                  </Link>
                )}
                {profile.user.socialLinks.website && (
                  <Link href={profile.user.socialLinks.website} target="_blank" className="text-slate-400 hover:text-orange-600 transition-colors">
                    <Globe className="h-5 w-5" />
                  </Link>
                )}
              </div>
            )}
          </div>
          <div className="rounded-3xl bg-white/70 p-5 shadow-[0_12px_34px_rgba(28,25,23,0.07)]">
            <div className="grid min-w-[220px] grid-cols-2 gap-6 text-sm text-stone-500">
              <p><span className="block font-display text-3xl font-bold text-stone-950">{profile.stats.published}</span>Stories</p>
              <p><span className="block font-display text-3xl font-bold text-stone-950">{profile.stats.totalViews.toLocaleString()}</span>Views</p>
            </div>
            <div className="mt-5">
            <PublicFollowButton publicId={profile.user.publicId} initialFollowers={profile.stats.followers} />
            </div>
          </div>
        </div>
        </div>
      </div>

      <div className="page-shell"><Suspense fallback={<div className="my-12 min-h-[400px] animate-pulse rounded-3xl bg-stone-100" />}>
        <PublicProfileBlogs
          initialPosts={profile.posts}
          initialPagination={profile.pagination || { page: 1, totalPages: 1, totalPosts: profile.posts.length, limit: 9 }}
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
