import Link from "next/link";
import { getPosts } from "@/lib/api";

export default async function ProfilePage() {
  const posts = await getPosts();

  return (
    <section className="page-shell py-14">
      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <aside className="section-card p-8">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange/15 font-display text-2xl font-semibold text-orange">
            OT
          </div>
          <h1 className="mt-5 font-display text-4xl font-semibold text-ink">OrangeType Creator</h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Blogger focused on typing systems, digital writing habits, and computer productivity.
          </p>
          <div className="mt-6 space-y-3 text-sm text-slate-600">
            <p>Posts published: {posts.length}</p>
            <p>Followers: 1,284</p>
            <p>Total views: 9,880</p>
          </div>
        </aside>
        <div className="space-y-6">
          <div className="section-card p-8">
            <h2 className="font-display text-3xl font-semibold text-ink">Recent articles</h2>
            <div className="mt-6 space-y-4">
              {posts.map((post) => (
                <Link key={post._id} href={`/blog/${post.slug}`} className="block rounded-2xl border border-slate-200 p-5 transition hover:border-orange">
                  <p className="text-sm font-semibold text-orange">{post.category}</p>
                  <h3 className="mt-2 text-xl font-semibold text-ink">{post.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{post.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
