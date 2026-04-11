"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useMemo, useRef, useState } from "react";
import { resetPassword } from "@/lib/api";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = useMemo(() => searchParams.get("email") || "", [searchParams]);
  const token = useMemo(() => searchParams.get("token") || "", [searchParams]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitLockRef.current || isSubmitting) {
      return;
    }

    if (!email || !token) {
      setMessage("This reset link is incomplete or invalid.");
      return;
    }

    if (!password || password !== confirmPassword) {
      setMessage("Passwords must match.");
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setMessage("");
    let keepLocked = false;

    try {
      const result = await resetPassword({ email, token, password });
      setMessage(result.message || "Password reset successful.");

      if ((result.message || "").toLowerCase().includes("successful")) {
        keepLocked = true;
        window.setTimeout(() => {
          router.push("/login");
        }, 1000);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to reset password right now.");
    } finally {
      if (!keepLocked) {
        submitLockRef.current = false;
        setIsSubmitting(false);
      }
    }
  }

  return (
    <section className="page-shell py-14 max-sm:py-7">
      <form onSubmit={handleSubmit} className="section-card mx-auto max-w-xl space-y-5 p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange">Reset password</p>
        <h1 className="font-display text-4xl font-semibold text-ink">Create a new password</h1>
        <p className="text-sm leading-7 text-slate-600">
          Set a new password for <span className="font-semibold text-ink">{email || "your account"}</span>.
        </p>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">New Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-orange"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Confirm Password</span>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-orange"
          />
        </label>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Updating..." : "Reset Password"}
        </button>
        {message && <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>}
        <p className="text-center text-sm text-slate-600">
          Back to{" "}
          <Link href="/login" className="font-semibold text-orange transition hover:text-ink">
            Login
          </Link>
        </p>
      </form>
    </section>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <section className="page-shell py-14 max-sm:py-7">
          <div className="section-card mx-auto max-w-xl p-8 text-sm text-slate-600">Loading reset password form...</div>
        </section>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
