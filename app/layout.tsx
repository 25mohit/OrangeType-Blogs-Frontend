import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { Analytics } from "@vercel/analytics/next"
import Providers from "./providers";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});


export const metadata: Metadata = {
  metadataBase: new URL("https://blogs.orangetype.in"),

  title: {
    default: "OrangeType Blogs | Typing Speed & Productivity Guides",
    template: "%s | OrangeType Blogs",
  },

  description:
    "Explore expert guides on improving typing speed, mastering touch typing, increasing accuracy, and boosting productivity with structured tutorials on OrangeType Blogs.",

  keywords: [
    "orangetype blogs",
    "typing blogs platform",
    "typing improvement blog",
    "typing speed blog",
    "touch typing articles",
    "typing productivity blog",
    "typing skills platform",
    "online typing guides",
  ],

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://blogs.orangetype.in",
    siteName: "OrangeType Blogs",
    title: "OrangeType Blogs | Typing Speed & Productivity Guides",
    description:
      "Learn how to improve typing speed and productivity with structured, practical typing tutorials.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "OrangeType Blogs - Typing Speed & Productivity",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "OrangeType Blogs | Typing Speed Guides",
    description:
      "Master touch typing and boost productivity with structured tutorials from OrangeType Blogs.",
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
  },

  category: "education",
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F37525", // orange-500
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  return (
    <html lang="en">
      <body
        style={{ backgroundColor: "#f5f5f5" }}
        className={`${montserrat.variable} antialiased`}
      >
        <Providers>
          <Analytics />
          <Navbar />
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
