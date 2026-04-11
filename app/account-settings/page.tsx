"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getProfile,
  requestPasswordChange,
  updateAccountSettings,
  verifyPasswordChange
} from "@/lib/api";
import { signOut } from "next-auth/react";

export default function AccountSettingsPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [requiresOtp, setRequiresOtp] = useState(false);
  const [authProvider, setAuthProvider] = useState<"local" | "google" | "github" | "gitlab">("local");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    bio: "",
    avatar: "",
    interests: ""
  });
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    otp: ""
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isPasswordSubmitting, setIsPasswordSubmitting] = useState(false);
  const saveLockRef = useRef(false);
  const passwordLockRef = useRef(false);

  useEffect(() => {
    const storedToken = window.localStorage.getItem("orangetype_token");

    if (!storedToken) {
      router.push("/login");
      return;
    }

    const authToken = storedToken;
    setToken(authToken);

    async function loadProfile() {
      try {
        const profile = await getProfile(authToken);

        if (!profile?.user) {
          throw new Error("Profile unavailable");
        }

        setFormData({
          name: profile.user.name || "",
          email: profile.user.email || "",
          bio: profile.user.bio || "",
          avatar: profile.user.avatar || "",
          interests: (profile.user.interests || []).join(", ")
        });
        setAuthProvider(profile.user.authProvider || "local");
      } catch {
        window.localStorage.removeItem("orangetype_token");
        window.dispatchEvent(new Event("orangetype-auth-change"));
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  async function handleSaveSettings() {
    if (!token || saveLockRef.current || isSaving) {
      return;
    }

    saveLockRef.current = true;
    setIsSaving(true);
    setMessage("");

    try {
      const result = await updateAccountSettings(token, {
        name: formData.name.trim(),
        bio: formData.bio.trim(),
        avatar: formData.avatar.trim(),
        interests: formData.interests
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      });

      setMessage(result?.name ? "Account settings updated successfully." : result.message || "Update completed.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to update settings right now.");
    } finally {
      saveLockRef.current = false;
      setIsSaving(false);
    }
  }

  async function handlePasswordStepOne() {
    if (!token || passwordLockRef.current || isPasswordSubmitting) {
      return;
    }

    if (!passwordData.oldPassword || !passwordData.newPassword) {
      setPasswordMessage("Please enter both current and new passwords.");
      return;
    }

    passwordLockRef.current = true;
    setIsPasswordSubmitting(true);
    setPasswordMessage("");

    try {
      const result = await requestPasswordChange(token, {
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword
      });

      setRequiresOtp(true);
      setPasswordMessage(result.message || "OTP sent.");
    } catch (error) {
      setPasswordMessage(error instanceof Error ? error.message : "Unable to request password change right now.");
    } finally {
      passwordLockRef.current = false;
      setIsPasswordSubmitting(false);
    }
  }

  async function handlePasswordStepTwo() {
    if (!token || passwordLockRef.current || isPasswordSubmitting) {
      return;
    }

    if (!passwordData.otp) {
      setPasswordMessage("Please enter the OTP sent to your email.");
      return;
    }

    passwordLockRef.current = true;
    setIsPasswordSubmitting(true);
    setPasswordMessage("");

    try {
      const result = await verifyPasswordChange(token, { otp: passwordData.otp });
      setPasswordMessage(result.message || "Password updated.");
      setRequiresOtp(false);
      setPasswordData({ oldPassword: "", newPassword: "", otp: "" });
    } catch (error) {
      setPasswordMessage(error instanceof Error ? error.message : "Unable to verify OTP right now.");
    } finally {
      passwordLockRef.current = false;
      setIsPasswordSubmitting(false);
    }
  }

  function handleLogout() {
    signOut({ redirect: false });
    window.localStorage.removeItem("orangetype_token");
    window.dispatchEvent(new Event("orangetype-auth-change"));
    router.push("/");
  }

  const isSocialAccount = authProvider !== "local";

  if (loading) {
    return (
      <section className="page-shell py-14 max-sm:py-7">
        <div className="section-card mx-auto max-w-4xl p-8 text-sm text-slate-600">Loading account settings...</div>
      </section>
    );
  }
  const buttonClassForSmallScreen = 'max-sm:text-xs max-sm:py-2 max-sm:px-3 h-fit'

  return (
    <section className="page-shell py-14 max-sm:py-7">
      <div className="mx-auto grid max-w-5xl gap-8">
        <div className="section-card p-8 max-sm:p-4">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange">Account settings</p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-ink">Manage your profile and preferences</h1>
          <div className="mt-8 grid gap-5">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Display Name</span>
              <input
                value={formData.name}
                onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-orange"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Email Address</span>
              <input
                value={formData.email}
                disabled
                className="w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500 outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Bio</span>
              <textarea
                value={formData.bio}
                onChange={(event) => setFormData((current) => ({ ...current, bio: event.target.value }))}
                className="min-h-28 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-orange"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Avatar URL</span>
              <input
                value={formData.avatar}
                onChange={(event) => setFormData((current) => ({ ...current, avatar: event.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-orange"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Interests</span>
              <input
                value={formData.interests}
                onChange={(event) => setFormData((current) => ({ ...current, interests: event.target.value }))}
                placeholder="typing, software, keyboards"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-orange"
              />
            </label>
          </div>
          <div className="mt-8 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={handleSaveSettings}
              disabled={isSaving}
              className={`rounded-full bg-ink px-6 py-3 ${buttonClassForSmallScreen} text-sm font-semibold text-white transition disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60`}>
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className={`rounded-full border border-slate-300 px-6 py-3 ${buttonClassForSmallScreen} text-sm font-semibold text-slate-700 transition hover:border-orange hover:text-orange`}>
              Logout
            </button>
          </div>
          {message && <p className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>}
        </div>

        <div className={`section-card p-8 max-sm:p-4 ${isSocialAccount ? "opacity-80" : ""}`}>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange">Password security</p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-ink">Change your password</h2>
          {isSocialAccount && (
            <p className="mt-3 rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
              Password change is disabled for {authProvider} login accounts. Please continue using {authProvider} sign-in.
            </p>
          )}
          <div className="mt-8 grid gap-5">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Current Password</span>
              <input
                type="password"
                value={passwordData.oldPassword}
                onChange={(event) => setPasswordData((current) => ({ ...current, oldPassword: event.target.value }))}
                disabled={isSocialAccount}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-orange disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">New Password</span>
              <input
                type="password"
                value={passwordData.newPassword}
                onChange={(event) => setPasswordData((current) => ({ ...current, newPassword: event.target.value }))}
                disabled={isSocialAccount}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-orange disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
              />
            </label>
            {!requiresOtp ? (
              <button
                type="button"
                onClick={handlePasswordStepOne}
                disabled={isPasswordSubmitting || isSocialAccount}
                className={`w-fit rounded-full bg-ink px-6 ${buttonClassForSmallScreen} py-3 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60`}>
                {isPasswordSubmitting ? "Sending OTP..." : "Request Password Change"}
              </button>
            ) : (
              <>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Email OTP</span>
                  <input
                    value={passwordData.otp}
                    onChange={(event) => setPasswordData((current) => ({ ...current, otp: event.target.value }))}
                    disabled={isSocialAccount}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-orange disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                  />
                </label>
                <button
                  type="button"
                  onClick={handlePasswordStepTwo}
                  disabled={isPasswordSubmitting || isSocialAccount}
                  className="w-fit rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isPasswordSubmitting ? "Verifying..." : "Verify OTP and Update Password"}
                </button>
              </>
            )}
          </div>
          {passwordMessage && (
            <p className="mt-5 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-700">{passwordMessage}</p>
          )}
        </div>
      </div>
    </section>
  );
}
