import { Suspense } from "react";
import type { Metadata } from "next";
import { SearchResults } from "@/components/search-results";

export const metadata: Metadata = {
  title: "Search Blogs",
  description: "Search blogs by title, summary, and topic on OrangeType Blogs."
};

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen animate-pulse bg-stone-100" />}>
      <SearchResults />
    </Suspense>
  );
}
