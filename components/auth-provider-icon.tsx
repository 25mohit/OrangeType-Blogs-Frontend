type AuthProviderIconProps = {
  provider: "local" | "google" | "github" | "gitlab";
  className?: string;
};

export function AuthProviderIcon({ provider, className = "h-5 w-5" }: AuthProviderIconProps) {
  if (provider === "google") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
        <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.4-.18-2.07H12v3.91h5.38a4.6 4.6 0 0 1-2 3.02v2.54h3.24c1.9-1.75 2.98-4.33 2.98-7.4Z" />
        <path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.62-2.37l-3.24-2.54c-.9.6-2.05.96-3.38.96-2.6 0-4.81-1.76-5.6-4.13H3.05v2.62A10 10 0 0 0 12 22Z" />
        <path fill="#FBBC05" d="M6.4 13.92a6 6 0 0 1 0-3.84V7.46H3.05a10 10 0 0 0 0 9.08l3.35-2.62Z" />
        <path fill="#EA4335" d="M12 5.95c1.47 0 2.79.5 3.82 1.5l2.87-2.87A9.63 9.63 0 0 0 12 2a10 10 0 0 0-8.95 5.46l3.35 2.62c.79-2.37 3-4.13 5.6-4.13Z" />
      </svg>
    );
  }

  if (provider === "github") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
        <path fill="#181717" d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2.2c-3.22.7-3.9-1.37-3.9-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.73.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.04 1.77 2.72 1.26 3.38.96.1-.75.4-1.26.74-1.55-2.57-.3-5.27-1.29-5.27-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.16 1.18a10.95 10.95 0 0 1 5.75 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.71 5.39-5.29 5.68.42.36.79 1.06.79 2.14v3.24c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .7Z" />
      </svg>
    );
  }

  if (provider === "gitlab") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
        <path fill="#E24329" d="m12 22 4.42-13.6H7.58L12 22Z" />
        <path fill="#FC6D26" d="M12 22 7.58 8.4H1.39L12 22Zm0 0L22.61 8.4h-6.19L12 22Z" />
        <path fill="#FCA326" d="M1.39 8.4.05 12.52a.91.91 0 0 0 .33 1.02L12 22 1.39 8.4Zm21.22 0 1.34 4.12a.91.91 0 0 1-.33 1.02L12 22 22.61 8.4Z" />
        <path fill="#E24329" d="M1.39 8.4h6.19L4.92.22c-.14-.43-.75-.43-.89 0L1.39 8.4Zm21.22 0h-6.19L19.08.22c.14-.43.75-.43.89 0l2.64 8.18Z" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <rect width="24" height="24" rx="6" fill="#EA580C" />
      <path d="M6.5 8.25 12 12l5.5-3.75M7 17h10a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1Z" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
