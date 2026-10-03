import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_VERCEL_ENV: process.env.VERCEL_ENV ?? "",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com"
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com"
      },
      {
        protocol: "https",
        hostname: "**.googleusercontent.com"
      },
      {
        protocol: "https",
        hostname: "secure.gravatar.com"
      },
      {
        protocol: "https",
        hostname: "gitlab.com"
      }
    ]
  },
  serverExternalPackages: ["mongoose", "@aws-sdk/client-sesv2"]
};

export default nextConfig;
