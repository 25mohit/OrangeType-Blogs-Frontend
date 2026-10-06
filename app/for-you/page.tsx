import type { Metadata } from "next";
import { ForYouFeed } from "@/components/for-you-feed";

export const metadata: Metadata = {
  title: "For you",
  description: "A personalized OrangeType reading list based on the topics you follow.",
  robots: { index: false, follow: false },
};

export default function ForYouPage() {
  return (
    <main>
      <section className="bg-[#f5f1eb] py-12 sm:py-16">
        <div className="page-shell">
          <p className="text-sm font-semibold text-orange-700">Your reading list</p>
          <h1 className="mt-3 font-display text-5xl font-bold tracking-[-0.04em] text-stone-950 sm:text-6xl">Stories picked around your interests.</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-stone-600">Fresh writing from the topics you follow, ordered by publication date.</p>
        </div>
      </section>
      <section className="page-shell py-12 sm:py-16"><ForYouFeed /></section>
    </main>
  );
}

