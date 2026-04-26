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
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Top Writers this month</h2>
        </div>
        <Link href="/search?type=writers" className="inline-flex items-center gap-2 text-sm font-bold text-orange-600 hover:text-orange-500 transition-colors uppercase tracking-widest">
          View all authors
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {WRITERS.map((writer) => (
          <Link key={writer.id} href={`/u/${writer.id}`} className="group">
            <div className="p-6 rounded-3xl bg-white border border-slate-100 shadow-sm transition-all hover:shadow-xl hover:border-orange-500/20">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl orange-gradient flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-orange-500/20 group-hover:scale-110 transition-transform">
                  {writer.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 group-hover:text-orange-600 transition-colors">
                    {writer.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{writer.bio}</p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
