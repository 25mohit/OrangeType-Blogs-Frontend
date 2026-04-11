"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { ForgotPasswordPageSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import { forgotPassword } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitLockRef.current || isSubmitting) {
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setMessage("");

    try {
      const result = await forgotPassword({ email: email.trim() });
      setMessage(result.message || "If an account exists for this email, a reset link has been sent.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to process your request right now.");
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <>
    <section className="page-shell py-14 max-sm:py-7">
      <form onSubmit={handleSubmit} className="section-card mx-auto max-w-xl space-y-5 p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange">Forgot password</p>
        <h1 className="font-display text-4xl font-semibold text-ink">Send a password reset link</h1>
        <p className="text-sm leading-7 text-slate-600">
          Enter the email address associated with your account and we&apos;ll send you a reset link.
        </p>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-orange"
          />
        </label>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Sending..." : "Send Reset Link"}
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
    <ForgotPasswordPageSrOnlySupplement />
    </>
  );
}
