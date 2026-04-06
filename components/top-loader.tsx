"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function TopLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isVisible, setIsVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isVisible) {
      return;
    }

    setProgress(100);

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    finishTimeoutRef.current = setTimeout(() => {
      setIsVisible(false);
      setProgress(0);
    }, 220);

    return () => {
      if (finishTimeoutRef.current) {
        clearTimeout(finishTimeoutRef.current);
      }
    };
  }, [pathname, searchParams, isVisible]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (finishTimeoutRef.current) {
        clearTimeout(finishTimeoutRef.current);
      }
    };
  }, []);

  function startLoading() {
    if (finishTimeoutRef.current) {
      clearTimeout(finishTimeoutRef.current);
    }

    setIsVisible(true);
    setProgress(14);

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      setProgress((current) => {
        if (current >= 88) {
          return current;
        }

        return current + Math.max(4, (92 - current) * 0.12);
      });
    }, 120);
  }

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a") as HTMLAnchorElement | null;

      if (!anchor) {
        return;
      }

      const href = anchor.getAttribute("href");
      const isModifiedClick = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

      if (!href || href.startsWith("http") || href.startsWith("#") || anchor.target === "_blank" || isModifiedClick) {
        return;
      }

      startLoading();
    };

    document.addEventListener("click", handleClick, true);

    return () => {
      document.removeEventListener("click", handleClick, true);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[9999] h-1" aria-hidden="true">
      <div
        className="h-full bg-gradient-to-r from-orange via-amber-400 to-sky origin-left transition-all duration-200 ease-out"
        style={{
          transform: `scaleX(${isVisible ? Math.min(progress / 100, 1) : 0})`,
          opacity: isVisible ? 1 : 0,
          boxShadow: "0 0 16px rgba(249, 115, 22, 0.45)"
        }}
      />
    </div>
  );
}
