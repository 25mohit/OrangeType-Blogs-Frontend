import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TopLoader } from "@/components/top-loader";
import { Analytics } from "@vercel/analytics/next";
import { isProductionSeo } from "@/lib/seo-environment";
import { getSiteUrl } from "@/lib/site-url";
import SessionProvider from "@/providers/SessionProvider";

export async function generateMetadata(): Promise<Metadata> {
  const base: Metadata = {
    title: {
      default: "OrangeType Blogs",
      template: "%s | OrangeType Blogs",
    },
    description: "A blogging platform for typing, software, computers, and digital writing.",
  };

  if (!isProductionSeo()) {
    return {
      ...base,
      robots: { index: false, follow: false },
    };
  }

  return {
    ...base,
    metadataBase: new URL(getSiteUrl()),
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SessionProvider>
          <Analytics />
          <Suspense fallback={null}>
            <TopLoader />
          </Suspense>
          <SiteHeader />
          <main>{children}</main>
          <Analytics />
          <SiteFooter />
        </SessionProvider>
      </body>
    </html>
  );
}
