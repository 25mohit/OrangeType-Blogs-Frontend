import Link from "next/link";

const WRITERS = [
  { name: "Sarah Drasner", bio: "Engineering Manager at Google", id: "sarah" },
  { name: "Lee Robinson", bio: "VP of Product at Vercel", id: "leerob" },
  { name: "Addy Osmani", bio: "Engineering Lead at Chrome", id: "addy" },
  { name: "Josh Comeau", bio: "Full-stack Developer & Educator", id: "josh" },
];

export function TopWriters() {
  return (
    <section className="page-shell py-12 sm:py-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-orange-600">Community</span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight dark:text-white">Top Writers this month</h2>
        </div>
        <Link href="/search?type=writers" className="text-sm font-bold text-slate-400 hover:text-orange-600 transition-colors">
          View all authors
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {WRITERS.map((writer) => (
          <Link key={writer.id} href={`/u/${writer.id}`} className="group">
            <div className="p-6 rounded-3xl bg-white border border-slate-100 shadow-sm transition-all hover:shadow-xl hover:border-orange-500/20 dark:bg-slate-900 dark:border-slate-800">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl orange-gradient flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-orange-500/20 group-hover:scale-110 transition-transform">
                  {writer.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-orange-600 transition-colors">
                    {writer.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{writer.bio}</p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
