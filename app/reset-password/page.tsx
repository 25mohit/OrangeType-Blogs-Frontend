"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useMemo, useRef, useState } from "react";
import { resetPassword } from "@/lib/api";
import { AuthRecoveryShell } from "@/components/auth-recovery-shell";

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
    <AuthRecoveryShell
      eyebrow="Final step"
      title="Choose a new password."
      description={`Set a fresh password for ${email || "your OrangeType account"}.`}
      formSide="right"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-stone-700">New password</span>
          <input
            type="password"
            required
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="field-control min-h-[52px]"
            placeholder="Create a strong password"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-stone-700">Confirm password</span>
          <input
            type="password"
            required
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="field-control min-h-[52px]"
            placeholder="Repeat your new password"
          />
        </label>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex min-h-[52px] w-full items-center justify-center rounded-lg bg-orange-600 px-6 text-sm font-bold text-white transition-colors hover:bg-orange-700 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Updating..." : "Reset Password"}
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
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <section className="min-h-[70vh] bg-white py-14"><div className="page-shell text-sm text-stone-600">Loading secure recovery…</div></section>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
