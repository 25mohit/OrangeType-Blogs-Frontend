"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { searchPosts } from "@/lib/api";
import { BlogPost } from "@/lib/types";
import { getPostCoverImage } from "@/lib/post-cover";
import Image from "next/image";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightText({ text, query }: { text: string; query: string }) {
  const normalizedQuery = query.trim();

  if (!normalizedQuery) {
    return <>{text}</>;
  }

  const pattern = new RegExp(`(${escapeRegExp(normalizedQuery)})`, "ig");
  const parts = text.split(pattern);

  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === normalizedQuery.toLowerCase() ? (
          <mark key={`${part}-${index}`} className="rounded bg-brand/20 px-1 text-current">
            {part}
          </mark>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        )
      )}
    </>
  );
}

export function BlogSearch({ className = "", autoFocus = false }: { className?: string; autoFocus?: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const shouldSearch = query.trim().length > 1;

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    window.addEventListener("click", handleOutside);
    return () => window.removeEventListener("click", handleOutside);
  }, []);

  useEffect(() => {
    if (!shouldSearch) {
      setResults([]);
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      setIsLoading(true);
      try {
        const nextResults = await searchPosts(query, 7);
        setResults(nextResults);
        setIsOpen(true);
      } finally {
        setIsLoading(false);
      }
    }, 220);

    return () => window.clearTimeout(timeoutId);
  }, [query, shouldSearch]);

  const searchHref = useMemo(() => `/search?q=${encodeURIComponent(query.trim())}`, [query]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          if (query.trim()) {
            setIsOpen(false);
            router.push(searchHref);
          }
        }}
        className={`relative flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 transition duration-200 ${isFocused
            ? "scale-[1.02] shadow-[0_16px_52px_rgba(15,23,42,0.14),0_0_72px_rgba(255,181,154,0.34),0_0_98px_rgba(147,197,253,0.28),0_0_120px_rgba(134,239,172,0.24)]"
            : ""
          }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-4 -z-10 rounded-full bg-gradient-to-r from-rose-200/50 via-sky-200/45 to-emerald-200/45 blur-3xl transition-opacity duration-300 ${isFocused ? "opacity-100" : "opacity-0"
            }`}
        />
        <Search className="h-4 w-4 text-slate-500" />
        <input
          autoFocus={autoFocus}
          type="search"
          name="q"
          aria-label="Search blogs"
          role="combobox"
          aria-expanded={isOpen && shouldSearch}
          aria-controls="blog-search-results"
          aria-autocomplete="list"
          value={query}
          onFocus={() => {
            setIsFocused(true);
            setIsOpen(shouldSearch);
          }}
          onBlur={() => setIsFocused(false)}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search blogs..."
          className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
        />
      </form>

      {isOpen && shouldSearch && (
        <div id="blog-search-results" role="listbox" className="absolute left-0 right-0 top-12 z-[80] w-full rounded-2xl border border-slate-200 bg-white p-2 shadow-xl transition-all duration-200">
          {isLoading ? (
            <p className="px-3 py-3 text-sm text-slate-600">Searching...</p>
          ) : results.length > 0 ? (
            <>
              <div className="max-h-[28rem] space-y-1 overflow-y-auto">
                {results.map((post) => (
                  <Link
                    role="option"
                    aria-selected="false"
                    key={post._id}
                    href={`/blog/${post.slug}`}
                    onClick={() => setIsOpen(false)}
                    className="flex gap-3 rounded-xl p-3 transition hover:bg-brand/5"
                  >
                    <Image
                      src={getPostCoverImage(post)}
                      alt={post.title}
                      width={80}
                      height={56}
                      className="h-14 w-20 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="line-clamp-1 text-sm font-semibold text-ink">
                        <HighlightText text={post.title} query={query} />
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
                        <HighlightText text={post.excerpt} query={query} />
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
              <Link
                href={searchHref}
                onClick={() => setIsOpen(false)}
                className="mt-2 block rounded-xl border border-slate-200 px-3 py-2 text-center text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand"
              >
                View all results
              </Link>
            </>
          ) : (
            <p className="px-3 py-3 text-sm text-slate-600">No matching blogs found.</p>
          )}
        </div>
      )}
    </div>
  );
}
