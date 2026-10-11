"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Clock3, LoaderCircle, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { searchPosts } from "@/lib/api";
import type { BlogPost } from "@/lib/types";
import { getFallbackPostCoverImage, getPostCoverImage } from "@/lib/post-cover";
import { PostCoverImage } from "@/components/post-cover-image";

const suggestedSearches = ["Technology & AI", "Business & Startups", "Culture & Society", "Typing & Keyboards"];

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightText({ text, query }: { text: string; query: string }) {
  const normalizedQuery = query.trim();
  if (!normalizedQuery) return <>{text}</>;

  const pattern = new RegExp(`(${escapeRegExp(normalizedQuery)})`, "ig");
  return (
    <>
      {text.split(pattern).map((part, index) =>
        part.toLowerCase() === normalizedQuery.toLowerCase() ? (
          <mark key={`${part}-${index}`} className="rounded-sm bg-orange-100 px-0.5 text-orange-900">
            {part}
          </mark>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        )
      )}
    </>
  );
}

type BlogSearchProps = {
  className?: string;
  autoFocus?: boolean;
  onNavigate?: () => void;
};

export function BlogSearch({ className = "", autoFocus = false, onNavigate }: BlogSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchRequestRef = useRef(0);
  const resultRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  const trimmedQuery = query.trim();
  const shouldSearch = trimmedQuery.length > 1;
  const searchHref = useMemo(() => `/search?q=${encodeURIComponent(trimmedQuery)}`, [trimmedQuery]);

  useEffect(() => {
    const requestId = ++searchRequestRef.current;
    setActiveIndex(-1);

    if (!shouldSearch) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timeoutId = window.setTimeout(async () => {
      try {
        const nextResults = await searchPosts(trimmedQuery, 6);
        if (requestId === searchRequestRef.current) setResults(nextResults);
      } catch {
        if (requestId === searchRequestRef.current) setResults([]);
      } finally {
        if (requestId === searchRequestRef.current) setIsLoading(false);
      }
    }, 220);

    return () => window.clearTimeout(timeoutId);
  }, [shouldSearch, trimmedQuery]);

  useEffect(() => {
    if (activeIndex < 0) return;
    resultRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  function submitSearch() {
    if (!trimmedQuery) return;
    onNavigate?.();
    router.push(searchHref);
  }

  function openResult(post: BlogPost) {
    onNavigate?.();
    router.push(`/blog/${post.slug}`);
  }

  return (
    <div className={className}>
      <form
        role="search"
        autoComplete="off"
        onSubmit={(event) => {
          event.preventDefault();
          submitSearch();
        }}
        className="flex min-h-14 items-center gap-3 rounded-2xl bg-stone-100 px-4 transition-[background-color,box-shadow] duration-200 focus-within:bg-white focus-within:shadow-[inset_0_0_0_1px_rgba(28,25,23,0.16),0_8px_22px_rgba(28,25,23,0.07)] sm:px-5"
      >
        <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-stone-500" />
        <input
          ref={inputRef}
          autoFocus={autoFocus}
          type="text"
          name="q"
          autoComplete="off"
          spellCheck={false}
          aria-label="Search stories by title or keyword"
          role="combobox"
          aria-expanded={shouldSearch}
          aria-controls="blog-search-results"
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? `blog-search-option-${results[activeIndex]?._id}` : undefined}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (isLoading || results.length === 0) return;

            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActiveIndex((current) => (current + 1) % results.length);
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((current) => (current <= 0 ? results.length - 1 : current - 1));
            } else if (event.key === "Enter" && activeIndex >= 0) {
              event.preventDefault();
              openResult(results[activeIndex]);
            }
          }}
          placeholder="Search by title or keyword"
          className="blog-search-input min-w-0 flex-1 bg-transparent text-base font-medium text-stone-900 outline-none placeholder:font-normal placeholder:text-stone-400 sm:text-lg"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-stone-500 transition-colors hover:bg-stone-200 hover:text-stone-900"
            aria-label="Clear search"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        )}
      </form>

      {!shouldSearch ? (
        <div className="px-1 pb-2 pt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">Popular searches</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestedSearches.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  setQuery(suggestion);
                  inputRef.current?.focus();
                }}
                className="rounded-full bg-stone-100 px-3.5 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-orange-50 hover:text-orange-800"
              >
                {suggestion}
              </button>
            ))}
          </div>
          <p className="mt-6 text-sm leading-6 text-stone-500">Start typing to search across published story titles, descriptions, and topics.</p>
        </div>
      ) : (
        <div id="blog-search-results" role="listbox" className="mt-5">
          <div className="mb-3 flex items-center justify-between px-1">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
              {isLoading ? "Searching OrangeType" : results.length ? `${results.length} suggested stories` : "Search results"}
            </p>
            {!isLoading && results.length > 0 && <span className="text-xs text-stone-400">Select a story to read</span>}
          </div>

          {isLoading ? (
            <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl bg-stone-50 text-stone-500">
              <LoaderCircle aria-hidden="true" className="h-6 w-6 animate-spin text-orange-600" />
              <p className="mt-3 text-sm">Finding useful stories…</p>
            </div>
          ) : results.length > 0 ? (
            <>
              <div className="max-h-[min(48vh,29rem)] space-y-1 overflow-y-auto pr-1 [scrollbar-width:thin]">
                {results.map((post, index) => (
                  <Link
                    role="option"
                    id={`blog-search-option-${post._id}`}
                    aria-selected={activeIndex === index}
                    key={post._id}
                    href={`/blog/${post.slug}`}
                    onClick={onNavigate}
                    onMouseEnter={() => setActiveIndex(index)}
                    onFocus={() => setActiveIndex(index)}
                    ref={(element) => {
                      resultRefs.current[index] = element;
                    }}
                    className={`group grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl p-2.5 transition-colors sm:grid-cols-[6.5rem_minmax(0,1fr)_auto] ${activeIndex === index ? "bg-stone-100" : "hover:bg-stone-100"}`}
                  >
                    <PostCoverImage
                      src={getPostCoverImage(post)}
                      fallbackSrc={getFallbackPostCoverImage()}
                      alt=""
                      width={104}
                      height={72}
                      className="h-[4.5rem] w-20 rounded-xl object-cover sm:w-[6.5rem]"
                    />
                    <div className="min-w-0 py-0.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-orange-700">
                        <span>{post.category}</span>
                        <span aria-hidden="true" className="text-stone-300">•</span>
                        <span className="truncate font-medium text-stone-500">{post.author.name}</span>
                      </div>
                      <p className="mt-1 line-clamp-1 font-display text-lg font-bold leading-snug text-stone-950">
                        <HighlightText text={post.title} query={trimmedQuery} />
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-stone-500">
                        <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>{post.readTime}</span>
                      </div>
                    </div>
                    <span className="mr-1 flex h-9 w-9 items-center justify-center rounded-full bg-white text-stone-500 shadow-sm transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-orange-700">
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </span>
                  </Link>
                ))}
              </div>
              <Link
                href={searchHref}
                onClick={onNavigate}
                className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-stone-950 px-4 text-sm font-semibold text-white transition-colors hover:bg-orange-700"
              >
                View all results for “{trimmedQuery}” <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </>
          ) : (
            <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl bg-stone-50 px-6 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-stone-500 shadow-sm"><Search aria-hidden="true" className="h-5 w-5" /></span>
              <p className="mt-4 font-semibold text-stone-900">No stories found</p>
              <p className="mt-1 max-w-sm text-sm leading-6 text-stone-500">Try a broader topic, a different title, or the writer’s name.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
