"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { getProviders, signIn, signOut, useSession } from "next-auth/react";
import { getCategories, loginUser, registerUser, socialLogin } from "@/lib/api";
import type { Category } from "@/lib/types";
import { useToast } from "@/components/toast-provider";
import { AuthProviderIcon } from "@/components/auth-provider-icon";
import { PasswordField } from "@/components/password-field";

type AuthFormProps = {
  mode: "login" | "register";
};

type SocialProvider = "google" | "github" | "gitlab";

const socialProviderOptions = [
  { id: "google" as const, label: "Google", Icon: AuthProviderIcon },
  { id: "github" as const, label: "GitHub", Icon: AuthProviderIcon },
  { id: "gitlab" as const, label: "GitLab", Icon: AuthProviderIcon }
];

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    interests: [] as string[]
  });
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [socialLoading, setSocialLoading] = useState<SocialProvider | null>(null);
  const [availableSocialProviders, setAvailableSocialProviders] = useState<SocialProvider[]>([]);
  const [availableCategories, setAvailableCategories] = useState<Category[]>([]);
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
    if (mode !== "register") return;
    getCategories().then(setAvailableCategories).catch(() => setAvailableCategories([]));
  }, [mode]);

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
          toast.success("Social login successful. Redirecting…");
          window.setTimeout(() => {
            router.push("/");
          }, 600);
          return;
        }

        toast.info(result.message || "Social login completed.");
      } catch (error) {
        await signOut({ redirect: false });
        socialExchangeRef.current = false;
        toast.error(error instanceof Error ? error.message : "Social login could not be completed.");
        setIsSubmitting(false);
        setSocialLoading(null);
      }
    }

    exchangeSocialSession();
  }, [data, router, status, toast]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitLockRef.current || isSubmitting) {
      return;
    }

    if (mode === "register" && !formData.name.trim()) {
      toast.info("Please enter your full name.");
      return;
    }

    if (!formData.email.trim() || !formData.password.trim()) {
      toast.info("Please enter your email and password.");
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    let keepLocked = false;

    try {
      const result =
        mode === "register"
          ? await registerUser({
            name: formData.name.trim(),
            email: formData.email.trim(),
            password: formData.password,
            interests: formData.interests
          })
          : await loginUser({ email: formData.email, password: formData.password });

      if (result.authenticated || result.registered) {
        if (mode === "register" && result.registered) {
          toast.success("Registration successful. Redirecting to sign in…");
          keepLocked = true;
          window.setTimeout(() => {
            router.push("/login");
          }, 900);
        } else {
          window.localStorage.setItem("orangetype_token", "cookie");
          window.dispatchEvent(new Event("orangetype-auth-change"));
          toast.success("Login successful. Redirecting…");
          keepLocked = true;
          window.setTimeout(() => {
            router.push("/");
          }, 700);
        }
      } else {
        toast.info(result.message || "Request completed.");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to complete the request right now.");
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
      await signIn(provider, { redirect: false });
    } catch (error) {
      console.error(error);
      toast.error("Social login failed.");
      setIsSubmitting(false);
      setSocialLoading(null);
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[1.25rem] bg-white shadow-[0_30px_90px_rgba(76,45,22,0.13)] lg:min-h-[690px] lg:grid-cols-[0.94fr_1.06fr]">
      <aside className={`relative isolate hidden min-h-[360px] flex-col justify-between overflow-hidden bg-[linear-gradient(145deg,#ff6a00_0%,#f04a22_45%,#b9365b_100%)] p-7 text-white sm:p-10 lg:flex lg:min-h-full lg:p-12 ${mode === "register" ? "auth-panel-shift-right lg:order-2" : "auth-panel-shift-left lg:order-1"}`}>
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
              : "Publish thoughtful stories, build a writer profile, and meet readers who care about your perspective."}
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
                    <Icon provider={id} className="h-[18px] w-[18px]" />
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

          <PasswordField
            label="Password"
            labelAction={mode === "login" ? (
              <Link href="/forgot-password" className="text-sm font-medium text-orange-700 transition-colors hover:text-stone-950">Forgot password?</Link>
            ) : undefined}
            required
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={formData.password}
            onChange={(event) => setFormData((current) => ({ ...current, password: event.target.value }))}
            className="min-h-[52px]"
            placeholder="Enter your password"
          />

          {mode === "register" && availableCategories.length > 0 && (
            <fieldset>
              <legend className="text-sm font-semibold text-stone-700">What interests you?</legend>
              <p className="mt-1 text-xs leading-5 text-stone-500">Optional—choose up to five topics to shape your profile.</p>
              <div className="mt-3 flex max-h-36 flex-wrap gap-2 overflow-y-auto pr-1">
                {availableCategories.map((category) => {
                  const selected = formData.interests.includes(category.name);
                  return <button key={category.slug} type="button" aria-pressed={selected} onClick={() => setFormData((current) => ({ ...current, interests: selected ? current.interests.filter((item) => item !== category.name) : current.interests.length < 5 ? [...current.interests, category.name] : current.interests }))} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${selected ? "bg-orange-600 text-white" : "bg-stone-100 text-stone-700 hover:bg-orange-50 hover:text-orange-800"}`}>{category.name}</button>;
                })}
              </div>
            </fieldset>
          )}

          <button type="submit" disabled={isSubmitting} className="group flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-6 text-sm font-bold text-white transition-colors hover:bg-orange-700 disabled:pointer-events-none disabled:opacity-60">
            {isSubmitting ? (mode === "login" ? "Signing in..." : "Creating account...") : mode === "login" ? "Continue to workspace" : "Create writer account"}
            {!isSubmitting && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
          </button>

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
