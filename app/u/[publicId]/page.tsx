import { notFound } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { SectionHeading } from "@/components/section-heading";
import { getPublicProfile } from "@/lib/api";

export default async function PublicProfilePage({ params }: { params: Promise<{ publicId: string }> }) {
  const { publicId } = await params;
  const profile = await getPublicProfile(publicId);

  if (!profile) {
    notFound();
  }

  return (
    <section className="page-shell py-14">
      <div className="section-card p-8 sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange">Public Profile</p>
        <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="font-display text-4xl font-semibold text-ink sm:text-5xl">{profile.user.name}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
              {profile.user.bio || "This writer hasn't added a public bio yet."}
            </p>
          </div>
          <div className="grid min-w-[220px] gap-3 text-sm text-slate-600 sm:text-right">
            <p>Published blogs: {profile.stats.published}</p>
            <p>Total views: {profile.stats.totalViews.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="py-10">
        <SectionHeading
          eyebrow="Published writing"
          title={`Stories from ${profile.user.name}`}
          description="Browse the public articles this writer has published on OrangeType Blogs."
        />
        {profile.posts.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {profile.posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        ) : (
          <div className="section-card p-6 text-sm text-slate-600">No blogs to show.</div>
        )}
      </div>
    </section>
  );
}
