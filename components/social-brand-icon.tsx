import type { SocialLinks } from "@/lib/types";

export type SocialNetwork = keyof SocialLinks;

interface SocialBrandIconProps {
  network: SocialNetwork;
  className?: string;
}

export function SocialBrandIcon({ network, className = "h-5 w-5" }: SocialBrandIconProps) {
  if (network === "linkedin") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
        <path fill="#0A66C2" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V8.98h3.42v1.57h.05c.48-.9 1.64-1.85 3.37-1.85 3.61 0 4.27 2.37 4.27 5.46v6.29ZM5.32 7.41a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13Zm1.78 13.04H3.54V8.98H7.1v11.47Z" />
      </svg>
    );
  }

  if (network === "twitter") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
        <path fill="#000000" d="M18.9 2H22l-6.77 7.74L23.2 22h-6.24l-4.89-6.39L6.48 22H3.36l7.26-8.3L2.97 2h6.4l4.42 5.84L18.9 2Zm-1.1 17.84h1.73L8.43 4.05H6.58L17.8 19.84Z" />
      </svg>
    );
  }

  if (network === "instagram") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
        <defs>
          <linearGradient id="instagram-profile-gradient" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFDC80" />
            <stop offset="0.32" stopColor="#F77737" />
            <stop offset="0.62" stopColor="#E1306C" />
            <stop offset="1" stopColor="#833AB4" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="22" height="22" rx="6" fill="url(#instagram-profile-gradient)" />
        <circle cx="12" cy="12" r="4.25" fill="none" stroke="white" strokeWidth="1.8" />
        <circle cx="17.6" cy="6.5" r="1.15" fill="white" />
        <rect x="4.25" y="4.25" width="15.5" height="15.5" rx="4.5" fill="none" stroke="white" strokeWidth="1.6" />
      </svg>
    );
  }

  if (network === "github") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
        <path fill="#181717" d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2.2c-3.22.7-3.9-1.37-3.9-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.73.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.04 1.77 2.72 1.26 3.38.96.1-.75.4-1.26.74-1.55-2.57-.3-5.27-1.29-5.27-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.16 1.18a10.95 10.95 0 0 1 5.75 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.71 5.39-5.29 5.68.42.36.79 1.06.79 2.14v3.24c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .7Z" />
      </svg>
    );
  }

  if (network === "gitlab") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
        <path fill="#E24329" d="m12 22 4.42-13.6H7.58L12 22Z" />
        <path fill="#FC6D26" d="M12 22 7.58 8.4H1.39L12 22Zm0 0L22.61 8.4h-6.19L12 22Z" />
        <path fill="#FCA326" d="M1.39 8.4.05 12.52a.91.91 0 0 0 .33 1.02L12 22 1.39 8.4Zm21.22 0 1.34 4.12a.91.91 0 0 1-.33 1.02L12 22 22.61 8.4Z" />
        <path fill="#E24329" d="M1.39 8.4h6.19L4.92.22c-.14-.43-.75-.43-.89 0L1.39 8.4Zm21.22 0h-6.19L19.08.22c.14-.43.75-.43.89 0l2.64 8.18Z" />
      </svg>
    );
  }

  if (network === "medium") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
        <ellipse cx="6.6" cy="12" rx="5.6" ry="7" fill="#000000" />
        <ellipse cx="16.2" cy="12" rx="2.8" ry="6.55" fill="#000000" />
        <ellipse cx="21.15" cy="12" rx="1.15" ry="5.8" fill="#000000" />
      </svg>
    );
  }

  if (network === "behance") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
        <rect width="24" height="24" rx="4" fill="#1769FF" />
        <path fill="white" d="M4.25 6.7h5.1c2.08 0 3.5 1.04 3.5 2.8 0 1.05-.5 1.84-1.35 2.3 1.19.4 1.92 1.36 1.92 2.72 0 2.08-1.68 3.28-4.05 3.28H4.25V6.7Zm4.7 4.37c.94 0 1.5-.42 1.5-1.2 0-.76-.54-1.15-1.5-1.15H6.7v2.35h2.25Zm.2 4.68c1.15 0 1.78-.48 1.78-1.4 0-.9-.63-1.36-1.78-1.36H6.7v2.76h2.45Zm5.23-7.9h5.15V9.2h-5.15V7.85Zm5.98 6.85h-4.5c.12 1.14.76 1.72 1.74 1.72.7 0 1.22-.27 1.55-.8h1.77c-.5 1.56-1.84 2.47-3.67 2.47-2.3 0-3.82-1.64-3.82-4.1 0-2.4 1.55-4.1 3.77-4.1 2.45 0 3.86 1.88 3.86 4.32 0 .17-.01.32-.02.49Zm-4.47-1.35h2.6c-.1-1.06-.6-1.65-1.28-1.65-.75 0-1.2.55-1.32 1.65Z" />
      </svg>
    );
  }

  if (network === "dribbble") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
        <circle cx="12" cy="12" r="11" fill="#EA4C89" />
        <path d="M5 5.9c3.9 2.55 6.7 6.7 8.2 11.95M3.1 11.25c5.1.12 10.8-1.45 15.2-5.25M7.1 20.15c2.55-4.8 6.6-7.1 13.75-6.45" fill="none" stroke="white" strokeWidth="1.35" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <circle cx="12" cy="12" r="10" fill="#EA580C" />
      <path d="M2.5 12h19M12 2.5c2.7 2.75 4.1 5.92 4.1 9.5S14.7 18.75 12 21.5C9.3 18.75 7.9 15.58 7.9 12S9.3 5.25 12 2.5Z" fill="none" stroke="white" strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  );
}
