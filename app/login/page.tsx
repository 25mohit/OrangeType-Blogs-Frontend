import { AuthForm } from "@/components/auth-form";
import { LoginPageSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Sign in to your writer account",
  description:
    "Log in to OrangeType Blogs to publish and edit articles, manage drafts and inactive posts, update your public writer profile, and track views on blogs.orangetype.in.",
  socialDescription:
    "Secure login for OrangeType Blogs writers — manage posts, profile, and account settings.",
  path: "/login",
  keywords: [
    "OrangeType Blogs login",
    "writer login",
    "blog account sign in",
    "writing community",
    "publish articles",
    "blogs.orangetype.in",
  ],
  ogImageAlt: "Sign in to OrangeType Blogs",
});

export default function LoginPage() {
  return (
    <section className="bg-white py-10 sm:py-16 lg:py-20">
      <div className="page-shell"><AuthForm mode="login" /></div>
      <LoginPageSrOnlySupplement />
    </section>
  );
}
