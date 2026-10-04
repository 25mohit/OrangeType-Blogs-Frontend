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
    <section className="page-shell py-14 max-sm:py-7">
      <div className="static-card max-sm:border-none max-sm:rounded-none max-sm:p-0 p-8 sm:p-10">
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-orange-600">Public Profile</p>
        <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">{profile.user.name}</h1>
            <p className={`mt-4 max-w-2xl text-lg leading-relaxed text-slate-600 ${profile.user.bio ? '' : 'italic'}`}>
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
                    <div className="h-5 w-5 flex items-center justify-center font-bold text-[10px] border border-slate-400 rounded-sm">M</div>
                  </Link>
                )}
                {profile.user.socialLinks.behance && (
                  <Link href={profile.user.socialLinks.behance} target="_blank" className="text-slate-400 hover:text-orange-600 transition-colors">
                    <div className="h-5 w-5 flex items-center justify-center font-bold text-[10px] border border-slate-400 rounded-sm">Bē</div>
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
          <div className="grid min-w-[220px] gap-2 text-sm font-medium text-slate-500 sm:text-right">
            <p>Published blogs: <span className="text-slate-900">{profile.stats.published}</span></p>
            <p>Total views: <span className="text-slate-900">{profile.stats.totalViews.toLocaleString()}</span></p>
          </div>
          <div className="sm:ml-4">
            <PublicFollowButton publicId={profile.user.publicId} initialFollowers={profile.stats.followers} />
          </div>
        </div>
      </div>

      <Suspense fallback={<div className="my-12 min-h-[400px] animate-pulse rounded-2xl bg-slate-100" />}>
        <PublicProfileBlogs
          initialPosts={profile.posts}
          initialPagination={profile.pagination || { page: 1, totalPages: 1, totalPosts: profile.posts.length, limit: 9 }}
          availableCategories={profile.availableCategories || []}
          publicId={publicId}
          writerName={profile.user.name}
          initialCategory={requestedCategory}
        />
      </Suspense>
      <PublicWriterProfileSrOnlySupplement writerName={profile.user.name} />
    </section>
  );
}
