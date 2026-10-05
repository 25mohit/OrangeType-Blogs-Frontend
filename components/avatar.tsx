"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";

type AvatarProps = {
  src?: string | null;
  name: string;
  alt?: string;
  className?: string;
  fallbackClassName?: string;
  shape?: "full" | "md";
};

function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

export function Avatar({
  src,
  name,
  alt = "",
  className = "",
  fallbackClassName = "bg-orange-100 text-orange-800",
  shape = "full",
}: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const normalizedSrc = src?.trim();
  const validSrc = normalizedSrc && /^https?:\/\//i.test(normalizedSrc);
  const showImage = Boolean(validSrc) && !failed;
  const shapeClass = shape === "md" ? "rounded-md" : "rounded-full";

  useEffect(() => {
    setFailed(false);
  }, [normalizedSrc]);

  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden ${shapeClass} ${className}`}>
      {showImage ? (
        <img
          src={normalizedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden={alt === ""} className={`flex h-full w-full items-center justify-center font-display font-bold ${fallbackClassName}`}>
          {getInitials(name)}
        </span>
      )}
    </span>
  );
}
