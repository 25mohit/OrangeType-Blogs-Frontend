import { TopWriter } from "@/lib/types";
import Link from "next/link";
import Image from "next/image";

type TopWritersProps = {
  writers: TopWriter[];
};

export function TopWriters({ writers }: TopWritersProps) {
  if (writers.length === 0) return null;

  return (
    <section className="page-shell py-12 sm:py-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-orange-600">Community</span>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Top Writers this month</h2>
        </div>
        <Link href="/authors" className="inline-flex items-center gap-2 text-sm font-bold text-orange-600 hover:text-orange-500 transition-colors uppercase tracking-widest">
          View all authors
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {writers.map((writer) => (
          <Link key={writer.publicId} href={`/u/${writer.publicId}`} className="group">
            <div className="p-6 rounded-3xl bg-white border border-slate-100 shadow-sm transition-all hover:shadow-xl hover:border-orange-500/20">
              <div className="flex items-center gap-4">
                {writer.avatar ? (
                  <Image
                    src={writer.avatar} 
                    alt={writer.name} 
                    width={48}
                    height={48}
                    className="h-12 w-12 rounded-2xl object-cover shadow-lg shadow-orange-500/20 group-hover:scale-110 transition-transform"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 shadow-sm group-hover:scale-110 transition-transform">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-slate-900 group-hover:text-orange-600 transition-colors truncate">
                    {writer.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{writer.bio}</p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
