"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Chrome, Github, Gitlab } from "lucide-react";
import { signIn, signOut, useSession } from "next-auth/react";
import { loginUser, registerUser, socialLogin } from "@/lib/api";

type AuthFormProps = {
  mode: "login" | "register";
};

type SocialProvider = "google" | "github" | "gitlab";

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [socialLoading, setSocialLoading] = useState<SocialProvider | null>(null);
  const submitLockRef = useRef(false);
  const socialExchangeRef = useRef(false);
  const { data, status } = useSession();

  useEffect(() => {
    async function exchangeSocialSession() {
      const provider = data?.user?.provider as SocialProvider | undefined;
      const providerId = data?.user?.providerId;
      const email = data?.user?.email;
      const name = data?.user?.name;

      if (status !== "authenticated" || socialExchangeRef.current || !provider || !providerId || !email || !name) {
        return;
      }

      socialExchangeRef.current = true;
      setIsSubmitting(true);
      setSubmitted(false);
      setMessage("");

      try {
        const result = await socialLogin({
          email,
          name,
          image: data?.user?.image || "",
          provider,
          providerId
        });

        if (result.authenticated) {
          window.localStorage.setItem("orangetype_token", "cookie");
          window.dispatchEvent(new Event("orangetype-auth-change"));
          setSubmitted(true);
          setMessage("Social login successful. Redirecting to homepage...");
          window.setTimeout(() => {
            router.push("/");
          }, 600);
          return;
        }

        setSubmitted(true);
        setMessage(result.message || "Social login completed.");
      } catch (error) {
        await signOut({ redirect: false });
        socialExchangeRef.current = false;
        setSubmitted(true);
        setMessage(error instanceof Error ? error.message : "Social login could not be completed.");
        setIsSubmitting(false);
        setSocialLoading(null);
      }
    }

    exchangeSocialSession();
  }, [data, router, status]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitLockRef.current || isSubmitting) {
      return;
    }

    if (mode === "register" && !formData.name.trim()) {
      setSubmitted(true);
      setMessage("Please enter your full name.");
      return;
    }

    if (!formData.email.trim() || !formData.password.trim()) {
      setSubmitted(true);
      setMessage("Please enter your email and password.");
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setSubmitted(false);
    setMessage("");
    let keepLocked = false;

    try {
      const result =
        mode === "register"
          ? await registerUser({
            name: formData.name.trim(),
            email: formData.email.trim(),
            password: formData.password
          })
          : await loginUser({ email: formData.email, password: formData.password });

      if (result.authenticated || result.registered) {
        if (mode === "register" && result.registered) {
          setSubmitted(true);
          setMessage("Registration successful. Redirecting to login...");
          keepLocked = true;
          window.setTimeout(() => {
            router.push("/login");
          }, 900);
        } else {
          window.localStorage.setItem("orangetype_token", "cookie");
          window.dispatchEvent(new Event("orangetype-auth-change"));
          setSubmitted(true);
          setMessage("Login successful. Redirecting to homepage...");
          keepLocked = true;
          window.setTimeout(() => {
            router.push("/");
          }, 700);
        }
      } else {
        setSubmitted(true);
        setMessage(result.message || "Request completed.");
      }
    } catch (error) {
      setSubmitted(true);
      setMessage(error instanceof Error ? error.message : "API is not reachable yet. Start the backend server and try again.");
    } finally {
      if (!keepLocked) {
        submitLockRef.current = false;
        setIsSubmitting(false);
      }
    }
  }

  async function handleSocialLogin(provider: SocialProvider) {
    try {
      socialExchangeRef.current = false;
      setSocialLoading(provider);
      setIsSubmitting(true);
      setSubmitted(false);
      setMessage("");
      await signIn(provider, { redirect: false });
    } catch (error) {
      console.error(error);
      setSubmitted(true);
      setMessage("Social login failed");
      setIsSubmitting(false);
      setSocialLoading(null);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="section-card mx-auto max-w-xl space-y-5 p-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand">
          {mode === "login" ? "Welcome back" : "Join the community"}
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">
          {mode === "login" ? "Login to OrangeType Blogs" : "Create your account"}
        </h1>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => handleSocialLogin("google")}
          className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand disabled:pointer-events-none disabled:opacity-60"
        >
          <Chrome className="h-4 w-4" />
          {socialLoading === "google" ? "Opening..." : "Google"}
        </button>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => handleSocialLogin("github")}
          className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand disabled:pointer-events-none disabled:opacity-60"
        >
          <Github className="h-4 w-4" />
          {socialLoading === "github" ? "Opening..." : "GitHub"}
        </button>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => handleSocialLogin("gitlab")}
          className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand disabled:pointer-events-none disabled:opacity-60"
        >
          <Gitlab className="h-4 w-4" />
          {socialLoading === "gitlab" ? "Opening..." : "GitLab"}
        </button>
      </div>
      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">or continue with email</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>
      {mode === "register" && (
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Full Name</span>
          <input
            required
            value={formData.name}
            onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand"
          />
        </label>
      )}
      <label className="block">
        <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
        <input
          type="email"
          required
          value={formData.email}
          onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
          className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand"
        />
      </label>
      <label className="block">
        <span className="mb-2 block text-sm font-medium text-slate-700">Password</span>
        <input
          type="password"
          required
          value={formData.password}
          onChange={(event) => setFormData((current) => ({ ...current, password: event.target.value }))}
          className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand"
        />
      </label>
      {mode === "login" && (
        <p className="text-right text-sm text-slate-600">
          Forgot your password?{" "}
          <Link href="/forgot-password" className="font-semibold text-brand transition hover:text-ink">
            Reset it
          </Link>
        </p>
      )}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? (mode === "login" ? "Logging in..." : "Registering...") : mode === "login" ? "Login" : "Register"}
      </button>
      {submitted && (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </p>
      )}
      <p className="text-center text-sm text-slate-600">
        {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
        <Link
          href={mode === "login" ? "/register" : "/login"}
          className="font-semibold text-brand transition hover:text-ink"
        >
          {mode === "login" ? "Register" : "Login"}
        </Link>
      </p>
    </form>
  );
}
