import { AuthForm } from "@/components/auth-form";
import { RegisterPageSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Create your writer account",
  description:
    "Register for OrangeType Blogs to publish long-form articles about typing, software, computers, and productivity. Build a public profile, collect views, and share drafts before publishing.",
  socialDescription:
    "Join OrangeType Blogs — create a free writer account and start publishing typing and tech articles.",
  path: "/register",
  keywords: [
    "OrangeType Blogs register",
    "create writer account",
    "start a blog",
    "typing community",
    "software blog signup",
    "blogs.orangetype.in",
  ],
  ogImageAlt: "Create an OrangeType Blogs account",
});

export default function RegisterPage() {
  return (
    <section className="bg-white py-10 sm:py-16 lg:py-20">
      <div className="page-shell"><AuthForm mode="register" /></div>
      <RegisterPageSrOnlySupplement />
    </section>
  );
}
