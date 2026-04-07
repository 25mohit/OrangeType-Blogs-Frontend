import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TopLoader } from "@/components/top-loader";
import { Analytics } from "@vercel/analytics/next";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "OrangeType Blogs",
    template: "%s | OrangeType Blogs",
  },
  description: "A blogging platform for typing, software, computers, and digital writing.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Analytics />
        <Suspense fallback={null}>
          <TopLoader />
        </Suspense>
        <SiteHeader />
        <main>{children}</main>
        <Analytics />
        <SiteFooter />
      </body>
    </html>
  );
}
