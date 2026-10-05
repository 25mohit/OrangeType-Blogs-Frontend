import { BlogPost } from "@/lib/types";

function buildFallbackSvg() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fff5e8" />
          <stop offset="55%" stop-color="#ffffff" />
          <stop offset="100%" stop-color="#e8f5ff" />
        </linearGradient>
        <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ff7a18" />
          <stop offset="100%" stop-color="#1f8fcb" />
        </linearGradient>
      </defs>
      <rect width="1200" height="720" fill="url(#bg)" rx="36" />
      <circle cx="190" cy="150" r="110" fill="#ff7a18" opacity="0.12" />
      <circle cx="1010" cy="610" r="160" fill="#1f8fcb" opacity="0.10" />
      <circle cx="682" cy="260" r="138" fill="#ffffff" opacity="0.85" />
      <circle cx="682" cy="260" r="86" fill="#ff7a18" opacity="0.16" />
      <circle cx="682" cy="260" r="40" fill="#1f8fcb" opacity="0.32" />
      <rect x="84" y="446" width="420" height="128" rx="36" fill="#ffffff" opacity="0.82" />
      <g transform="translate(840 126)">
        <rect width="244" height="206" rx="36" fill="#ffffff" opacity="0.92" />
        <rect x="28" y="32" width="188" height="18" rx="9" fill="#0f172a" opacity="0.08" />
        <rect x="28" y="72" width="148" height="18" rx="9" fill="#0f172a" opacity="0.08" />
        <rect x="28" y="116" width="82" height="82" rx="24" fill="#ff7a18" opacity="0.18" />
        <rect x="126" y="126" width="88" height="12" rx="6" fill="#1f8fcb" opacity="0.35" />
        <rect x="126" y="152" width="64" height="12" rx="6" fill="#0f172a" opacity="0.08" />
      </g>
      <path d="M746 474c28 0 51 23 51 51s-23 51-51 51-51-23-51-51 23-51 51-51Zm0 28c-12 0-22 10-22 23s10 23 22 23 22-10 22-23-10-23-22-23Z" fill="#0f172a" opacity="0.12" />
      <path d="M768 546l72 72" stroke="#ff7a18" stroke-width="18" stroke-linecap="round" opacity="0.55" />
      <rect x="0" y="0" width="1200" height="720" rx="36" fill="none" stroke="#ffffff" stroke-opacity="0.6" stroke-width="4" />
      <rect x="18" y="18" width="1164" height="684" rx="28" fill="none" stroke="#ff7a18" stroke-opacity="0.08" stroke-width="2" />
    </svg>
  `;
}

export function getFallbackPostCoverImage() {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(buildFallbackSvg())}`;
}

export function getPostCoverImage(post: Pick<BlogPost, "title" | "category" | "coverImage" | "author">) {
  if (post.coverImage?.trim()) {
    return post.coverImage;
  }

  return getFallbackPostCoverImage();
}
