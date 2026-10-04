"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { getProviders, signIn, signOut, useSession } from "next-auth/react";
import { loginUser, registerUser, socialLogin } from "@/lib/api";

type AuthFormProps = {
  mode: "login" | "register";
};

type SocialProvider = "google" | "github" | "gitlab";

function GoogleBrandIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.4-.18-2.07H12v3.91h5.38a4.6 4.6 0 0 1-2 3.02v2.54h3.24c1.9-1.75 2.98-4.33 2.98-7.4Z" />
      <path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.62-2.37l-3.24-2.54c-.9.6-2.05.96-3.38.96-2.6 0-4.81-1.76-5.6-4.13H3.05v2.62A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.4 13.92a6 6 0 0 1 0-3.84V7.46H3.05a10 10 0 0 0 0 9.08l3.35-2.62Z" />
      <path fill="#EA4335" d="M12 5.95c1.47 0 2.79.5 3.82 1.5l2.87-2.87A9.63 9.63 0 0 0 12 2a10 10 0 0 0-8.95 5.46l3.35 2.62c.79-2.37 3-4.13 5.6-4.13Z" />
    </svg>
  );
}

function GitHubBrandIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path fill="#181717" d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2.2c-3.22.7-3.9-1.37-3.9-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.73.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.04 1.77 2.72 1.26 3.38.96.1-.75.4-1.26.74-1.55-2.57-.3-5.27-1.29-5.27-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.16 1.18a10.95 10.95 0 0 1 5.75 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.71 5.39-5.29 5.68.42.36.79 1.06.79 2.14v3.24c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .7Z" />
    </svg>
  );
}

function GitLabBrandIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path fill="#E24329" d="m12 22 4.42-13.6H7.58L12 22Z" />
      <path fill="#FC6D26" d="M12 22 7.58 8.4H1.39L12 22Zm0 0L22.61 8.4h-6.19L12 22Z" />
      <path fill="#FCA326" d="M1.39 8.4.05 12.52a.91.91 0 0 0 .33 1.02L12 22 1.39 8.4Zm21.22 0 1.34 4.12a.91.91 0 0 1-.33 1.02L12 22 22.61 8.4Z" />
      <path fill="#E24329" d="M1.39 8.4h6.19L4.92.22c-.14-.43-.75-.43-.89 0L1.39 8.4Zm21.22 0h-6.19L19.08.22c.14-.43.75-.43.89 0l2.64 8.18Z" />
    </svg>
  );
}

const socialProviderOptions = [
  { id: "google" as const, label: "Google", Icon: GoogleBrandIcon },
  { id: "github" as const, label: "GitHub", Icon: GitHubBrandIcon },
  { id: "gitlab" as const, label: "GitLab", Icon: GitLabBrandIcon }
];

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
  const [availableSocialProviders, setAvailableSocialProviders] = useState<SocialProvider[]>([]);
  const submitLockRef = useRef(false);
  const socialExchangeRef = useRef(false);
  const { data, status } = useSession();

  useEffect(() => {
    getProviders()
      .then((configured) => {
        const available = socialProviderOptions
          .map(({ id }) => id)
          .filter((id) => Boolean(configured?.[id]));
        setAvailableSocialProviders(available);
      })
      .catch(() => setAvailableSocialProviders([]));
  }, []);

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
    <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[1.25rem] bg-white shadow-[0_30px_90px_rgba(76,45,22,0.13)] lg:min-h-[690px] lg:grid-cols-[0.94fr_1.06fr]">
      <aside className={`relative isolate flex min-h-[360px] flex-col justify-between overflow-hidden bg-[linear-gradient(145deg,#ff6a00_0%,#f04a22_45%,#b9365b_100%)] p-7 text-white sm:p-10 lg:min-h-full lg:p-12 ${mode === "register" ? "auth-panel-shift-right lg:order-2" : "auth-panel-shift-left lg:order-1"}`}>
        <div aria-hidden="true" className="absolute -right-24 -top-20 -z-10 h-72 w-72 rounded-full bg-amber-300/45 blur-2xl" />
        <div aria-hidden="true" className="absolute -bottom-28 -left-20 -z-10 h-80 w-80 rounded-full bg-fuchsia-800/35 blur-3xl" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-25 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]" />

        <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/75">OrangeType · Writer workspace</p>

        <div className="my-10 max-w-md lg:my-14">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-orange-100">A home for useful ideas</p>
          <h2 className="mt-5 font-display text-[2.75rem] font-bold leading-[0.98] tracking-[-0.04em] text-white sm:text-5xl lg:text-[3.5rem]">
            {mode === "login" ? "Pick up where your writing left off." : "Turn what you know into something useful."}
          </h2>
          <p className="mt-6 max-w-sm text-base leading-7 text-orange-50/90">
            {mode === "login"
              ? "Your drafts, published stories, readers, and writing workspace are ready for you."
              : "Publish thoughtful stories, build a writer profile, and meet readers who care about practical work."}
          </p>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-white/90">
          {['Focused editor', 'Public profile', 'Reader insights'].map((item) => (
            <span key={item} className="inline-flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/[0.18]"><Check className="h-3 w-3" /></span>
              {item}
            </span>
          ))}
        </div>
      </aside>

      <div className={`flex items-center bg-white px-6 py-10 sm:px-12 lg:px-16 lg:py-14 ${mode === "register" ? "auth-panel-shift-left lg:order-1" : "auth-panel-shift-right lg:order-2"}`}>
        <form onSubmit={handleSubmit} className="mx-auto w-full max-w-md space-y-5">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-orange-600">
              {mode === "login" ? "Writer access" : "New writer"}
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-[-0.035em] text-stone-950 sm:text-5xl">
              {mode === "login" ? "Welcome back." : "Create your account."}
            </h1>
            <p className="mt-3 text-sm leading-6 text-stone-500">
              {mode === "login" ? "Sign in to continue to your OrangeType workspace." : "It takes less than a minute to start your writing space."}
            </p>
          </div>

          {availableSocialProviders.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-3">
              {socialProviderOptions
                .filter(({ id }) => availableSocialProviders.includes(id))
                .map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleSocialLogin(id)}
                    className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-stone-100 px-3 text-sm font-semibold text-stone-700 transition-colors hover:bg-orange-50 hover:text-orange-800 disabled:pointer-events-none disabled:opacity-60"
                  >
                    <Icon className="h-[18px] w-[18px]" />
                    {socialLoading === id ? "Opening..." : label}
                  </button>
                ))}
            </div>
          )}

          {availableSocialProviders.length > 0 && (
            <p className="text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-400">or use your email</p>
          )}

          {mode === "register" && (
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-stone-700">Full name</span>
              <input
                required
                autoComplete="name"
                value={formData.name}
                onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
                className="field-control min-h-[52px]"
                placeholder="How readers will know you"
              />
            </label>
          )}

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-stone-700">Email address</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={formData.email}
              onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
              className="field-control min-h-[52px]"
              placeholder="you@example.com"
            />
          </label>

          <label className="block">
            <span className="mb-2 flex items-center justify-between gap-4 text-sm font-semibold text-stone-700">
              Password
              {mode === "login" && (
                <Link href="/forgot-password" className="font-medium text-orange-700 transition-colors hover:text-stone-950">Forgot password?</Link>
              )}
            </span>
            <input
              type="password"
              required
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={formData.password}
              onChange={(event) => setFormData((current) => ({ ...current, password: event.target.value }))}
              className="field-control min-h-[52px]"
              placeholder="Enter your password"
            />
          </label>

          <button type="submit" disabled={isSubmitting} className="group flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-6 text-sm font-bold text-white transition-colors hover:bg-orange-700 disabled:pointer-events-none disabled:opacity-60">
            {isSubmitting ? (mode === "login" ? "Signing in..." : "Creating account...") : mode === "login" ? "Continue to workspace" : "Create writer account"}
            {!isSubmitting && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
          </button>

          {submitted && (
            <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>
          )}

          <p className="pt-2 text-center text-sm text-stone-600">
            {mode === "login" ? "New to OrangeType?" : "Already have an account?"}{" "}
            <Link href={mode === "login" ? "/register" : "/login"} className="font-bold text-orange-700 transition hover:text-stone-950">
              {mode === "login" ? "Create an account" : "Sign in"}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
