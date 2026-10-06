import { AuthForm } from "@/components/auth-form";
import { RegisterPageSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Create your writer account",
  description:
    "Register for OrangeType Blogs to publish original stories across technology, business, creativity, culture, learning, and life. Build a public writer profile and share your perspective.",
  socialDescription:
    "Join OrangeType Blogs — create a free writer account and publish knowledge, experiences, and ideas that matter to you.",
  path: "/register",
  keywords: [
    "OrangeType Blogs register",
    "create writer account",
    "start a blog",
    "writing community",
    "independent publishing",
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
