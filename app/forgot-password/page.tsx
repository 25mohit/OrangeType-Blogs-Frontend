"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { ForgotPasswordPageSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import { AuthRecoveryShell } from "@/components/auth-recovery-shell";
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
    <AuthRecoveryShell
      eyebrow="Account recovery"
      title="Reset your password."
      description="Enter the email address connected to your account. We’ll send you a secure reset link."
      formSide="left"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-stone-700">Email address</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="field-control min-h-[52px]"
            placeholder="you@example.com"
          />
        </label>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex min-h-[52px] w-full items-center justify-center rounded-lg bg-orange-600 px-6 text-sm font-bold text-white transition-colors hover:bg-orange-700 disabled:pointer-events-none disabled:opacity-60"
        >
          {isSubmitting ? "Sending..." : "Send Reset Link"}
        </button>
        {message && <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>}
        <p className="pt-2 text-center text-sm text-stone-600">
          Back to{" "}
          <Link href="/login" className="font-bold text-orange-700 transition hover:text-stone-950">
            sign in
          </Link>
        </p>
      </form>
    </AuthRecoveryShell>
    <ForgotPasswordPageSrOnlySupplement />
    </>
  );
}
