import { getAllAuthors } from "@/lib/api";
import { SectionHeading } from "@/components/section-heading";
import Link from "next/link";
import { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";
import Image from "next/image";

export const metadata: Metadata = buildPageMetadata({
  title: "Authors — Meet the Community",
  description: "Discover the writers, developers, and productivity enthusiasts sharing their stories on OrangeType.",
  path: "/authors",
});

export default async function AuthorsPage() {
  const authors = await getAllAuthors();

  return (
    <div className="bg-slate-50/50 py-12 sm:py-24">
      <div className="page-shell">
        <SectionHeading
          eyebrow="The Community"
          title="Meet our writers"
          description="A collection of talented individuals sharing insights on software, typing, and digital craftsmanship."
        />

        <div className="mt-12 sm:mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {authors.map((author) => (
            <Link 
              key={author.publicId} 
              href={`/u/${author.publicId}`} 
              className="group"
            >
              <div className="premium-card p-8 h-full flex flex-col items-center text-center">
                <div className="relative mb-6">
                  {author.avatar ? (
                    <Image
                      src={author.avatar} 
                      alt={author.name} 
                      width={96}
                      height={96}
                      className="h-24 w-24 rounded-3xl object-cover shadow-xl shadow-orange-500/10 group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="h-24 w-24 rounded-3xl bg-slate-100 flex items-center justify-center text-slate-400 shadow-sm group-hover:scale-105 transition-transform duration-500">
                      <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                  )}
                </div>

                <h3 className="text-xl font-bold text-slate-900 group-hover:text-orange-600 transition-colors">
                  {author.name}
                </h3>
                
                <p className="mt-2 text-sm text-slate-500 line-clamp-2 min-h-[2.5rem]">
                  {author.bio || "Crafting stories on OrangeType Blogs."}
                </p>

                <div className="mt-6 pt-6 border-t border-slate-100 w-full flex items-center justify-center overflow-hidden">
                  <div className="relative h-12 w-full flex flex-col items-center justify-center">
                    {/* Default State: Followers */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center transition-all duration-500 group-hover:-translate-y-full group-hover:opacity-0">
                      <span className="block text-lg font-bold text-slate-900">
                        {author.followersCount || 0}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Followers
                      </span>
                    </div>
                    {/* Hover State: Blogs */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center transition-all duration-500 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100">
                      <span className="block text-lg font-bold text-orange-600">
                        {author.blogCount || 0}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-orange-400">
                        Published Blogs
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-orange-600 group-hover:gap-3 transition-all uppercase tracking-widest">
                    View Profile
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {authors.length === 0 && (
          <div className="mt-20 text-center py-20 bg-white rounded-[3rem] border border-slate-100 shadow-sm">
            <div className="inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-50 text-slate-400 mb-6">
              <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-900">No authors found</h3>
            <p className="mt-2 text-slate-500">The community is just getting started. Check back later!</p>
          </div>
        )}
      </div>
    </div>
  );
}
