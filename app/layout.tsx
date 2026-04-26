import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TopLoader } from "@/components/top-loader";
import { Analytics } from "@vercel/analytics/next";
import { isProductionSeo } from "@/lib/seo-environment";
import { getSiteUrl } from "@/lib/site-url";
import SessionProvider from "@/providers/SessionProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";

const inter = Inter({ subsets: ["latin"] });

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
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen selection:bg-orange-100 selection:text-orange-900 dark:selection:bg-orange-900 dark:selection:text-orange-100`} suppressHydrationWarning>
        <ThemeProvider>
          <SessionProvider>
            <Analytics />
            <Suspense fallback={null}>
              <TopLoader />
            </Suspense>
            <SiteHeader />
            <main className="min-h-[calc(100vh-80px-400px)]">{children}</main>
            <SiteFooter />
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

