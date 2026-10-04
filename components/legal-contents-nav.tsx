"use client";

import { useEffect, useState } from "react";

type LegalContentsItem = {
  id: string;
  label: string;
};

type LegalContentsNavProps = {
  items: LegalContentsItem[];
  accent?: "orange" | "emerald";
  ariaLabel: string;
};

export function LegalContentsNav({ items, accent = "orange", ariaLabel }: LegalContentsNavProps) {
  const [activeId, setActiveId] = useState(items[0]?.id || "");

  useEffect(() => {
    let frame = 0;

    const updateActiveSection = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const readingLine = window.innerHeight * 0.34;
        let currentId = items[0]?.id || "";

        for (const item of items) {
          const section = document.getElementById(item.id);
          if (!section) continue;

          if (section.getBoundingClientRect().top <= readingLine) {
            currentId = item.id;
          } else {
            break;
          }
        }

        const reachedPageEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
        if (reachedPageEnd && items.length > 0) currentId = items[items.length - 1].id;
        setActiveId(currentId);
      });
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, [items]);

  const activeClasses = accent === "emerald"
    ? "font-semibold text-emerald-700"
    : "font-semibold text-orange-700";

  return (
    <nav className="mt-5 space-y-1" aria-label={ariaLabel}>
      {items.map((item) => {
        const isActive = activeId === item.id;

        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-current={isActive ? "location" : undefined}
            className={`block py-1.5 text-sm transition-colors ${isActive ? activeClasses : "text-stone-600 hover:text-stone-950"}`}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
