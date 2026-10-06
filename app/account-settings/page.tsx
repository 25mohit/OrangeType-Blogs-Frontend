"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Link2, LockKeyhole, LogOut, Save, ShieldCheck, UserRound } from "lucide-react";
import {
  getCategories,
  getProfile,
  logoutUser,
  requestPasswordChange,
  updateAccountSettings,
  verifyPasswordChange
} from "@/lib/api";
import type { Category } from "@/lib/types";
import { canonicalCategoryName } from "@/lib/categories";
import { signOut } from "next-auth/react";
import { useToast } from "@/components/toast-provider";
import { AuthProviderIcon } from "@/components/auth-provider-icon";
import { PasswordField } from "@/components/password-field";

export default function AccountSettingsPage() {
  const router = useRouter();
  const toast = useToast();
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [publicId, setPublicId] = useState("");
  const [requiresOtp, setRequiresOtp] = useState(false);
  const [authProvider, setAuthProvider] = useState<"local" | "google" | "github" | "gitlab">("local");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    bio: "",
    avatar: "",
    interests: [] as string[],
    socialLinks: {
      twitter: "",
      linkedin: "",
      instagram: "",
      github: "",
      gitlab: "",
      medium: "",
      behance: "",
      dribbble: "",
      website: ""
    }
  });
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    otp: ""
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isPasswordSubmitting, setIsPasswordSubmitting] = useState(false);
  const [availableCategories, setAvailableCategories] = useState<Category[]>([]);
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
        const [profile, categories] = await Promise.all([getProfile(authToken), getCategories()]);

        if (!profile?.user) {
          throw new Error("Profile unavailable");
        }

        setFormData({
          name: profile.user.name || "",
          email: profile.user.email || "",
          bio: profile.user.bio || "",
          avatar: profile.user.avatar || "",
          interests: Array.from(new Set((profile.user.interests || []).map(canonicalCategoryName))),
          socialLinks: {
            twitter: profile.user.socialLinks?.twitter || "",
            linkedin: profile.user.socialLinks?.linkedin || "",
            instagram: profile.user.socialLinks?.instagram || "",
            github: profile.user.socialLinks?.github || "",
            gitlab: profile.user.socialLinks?.gitlab || "",
            medium: profile.user.socialLinks?.medium || "",
            behance: profile.user.socialLinks?.behance || "",
            dribbble: profile.user.socialLinks?.dribbble || "",
            website: profile.user.socialLinks?.website || ""
          }
        });
        setPublicId(profile.user.publicId || "");
        setAuthProvider(profile.user.authProvider || "local");
        setAvailableCategories(categories);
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

    try {
      const result = await updateAccountSettings(token, {
        name: formData.name.trim(),
        bio: formData.bio.trim(),
        avatar: formData.avatar.trim(),
        interests: formData.interests,
        socialLinks: formData.socialLinks
      });

      window.dispatchEvent(new Event("orangetype-profile-change"));
      toast.success(result?.name ? "Account settings updated successfully." : result.message || "Update completed.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update settings right now.");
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
      toast.info("Please enter both current and new passwords.");
      return;
    }

    passwordLockRef.current = true;
    setIsPasswordSubmitting(true);

    try {
      const result = await requestPasswordChange(token, {
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword
      });

      setRequiresOtp(true);
      toast.success(result.message || "Verification code sent.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to request password change right now.");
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
      toast.info("Please enter the verification code sent to your email.");
      return;
    }

    passwordLockRef.current = true;
    setIsPasswordSubmitting(true);

    try {
      const result = await verifyPasswordChange(token, { otp: passwordData.otp });
      toast.success(result.message || "Password updated.");
      setRequiresOtp(false);
      setPasswordData({ oldPassword: "", newPassword: "", otp: "" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to verify the code right now.");
    } finally {
      passwordLockRef.current = false;
      setIsPasswordSubmitting(false);
    }
  }

  async function handleLogout() {
    await Promise.allSettled([logoutUser(), signOut({ redirect: false })]);
    window.localStorage.removeItem("orangetype_token");
    window.dispatchEvent(new Event("orangetype-auth-change"));
    toast.success("Signed out successfully.");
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
  const socialFields = [
    { key: "twitter", label: "X / Twitter", placeholder: "https://x.com/username" },
    { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/username" },
    { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/username" },
    { key: "github", label: "GitHub", placeholder: "https://github.com/username" },
    { key: "gitlab", label: "GitLab", placeholder: "https://gitlab.com/username" },
    { key: "medium", label: "Medium", placeholder: "https://medium.com/@username" },
    { key: "behance", label: "Behance", placeholder: "https://behance.net/username" },
    { key: "dribbble", label: "Dribbble", placeholder: "https://dribbble.com/username" },
    { key: "website", label: "Personal website", placeholder: "https://yourwebsite.com" },
  ] as const;
  const avatarPreviewUrl = /^https?:\/\//i.test(formData.avatar.trim()) ? formData.avatar.trim() : "";
  const providerLabel = authProvider === "local"
    ? "OrangeType"
    : authProvider.charAt(0).toUpperCase() + authProvider.slice(1);

  return (
    <section className="settings-page bg-white">
      <header className="bg-stone-950 text-white">
        <div className="page-shell max-w-6xl py-12 sm:py-16">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div className="flex items-center gap-5">
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-orange-500 font-display text-2xl font-bold text-white ring-4 ring-white/10">
                {avatarPreviewUrl ? (
                  <span aria-hidden="true" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${JSON.stringify(avatarPreviewUrl)})` }} />
                ) : (
                  formData.name.slice(0, 2).toUpperCase()
                )}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-orange-400">Account settings</p>
                <h1 className="mt-2 font-display text-4xl font-bold leading-[1.12] tracking-[-0.025em] sm:text-5xl">Your account, your voice.</h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-stone-300">Keep your public profile, links, and sign-in preferences up to date.</p>
              </div>
            </div>
            {publicId && (
              <Link href={`/u/${publicId}`} className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-white/10 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/15">
                View public profile <ExternalLink className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="page-shell max-w-6xl py-10 sm:py-14">
        <div className="grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
          <aside className="lg:sticky lg:top-32 lg:self-start">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-stone-400">Settings</p>
            <nav aria-label="Account settings sections" className="mt-4 grid gap-1 text-sm font-semibold text-stone-600">
              <a href="#profile" className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-stone-100 hover:text-stone-950"><UserRound className="h-4 w-4" /> Profile</a>
              <a href="#links" className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-stone-100 hover:text-stone-950"><Link2 className="h-4 w-4" /> Social links</a>
              <a href="#security" className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-stone-100 hover:text-stone-950"><LockKeyhole className="h-4 w-4" /> Security</a>
            </nav>
            <div className="mt-7 rounded-xl bg-stone-100 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-stone-400">Signed in with</p>
              <div className="mt-3 flex items-start gap-3">
                <AuthProviderIcon provider={authProvider} className="mt-0.5 h-7 w-7 shrink-0" />
                <div className="min-w-0">
                  {/* <p className="text-sm font-semibold capitalize text-stone-900">{authProvider}</p> */}
                  <p className="mt-1 break-all text-xs leading-5 text-stone-500">{formData.email}</p>
                </div>
              </div>
            </div>
            <button type="button" onClick={handleLogout} className="mt-4 inline-flex min-h-10 items-center gap-2 px-3 text-sm font-semibold text-stone-500 transition-colors hover:text-rose-700">
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </aside>

          <main className="min-w-0 max-w-3xl">
            <section id="profile" className="scroll-mt-36">
              <p className="text-sm font-semibold text-orange-700">Public profile</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-stone-950 sm:text-4xl">How readers know you</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600">These details appear beside your stories and on your public writer profile.</p>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-stone-700">Display name</span>
                  <input value={formData.name} onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))} className="field-control" />
                </label>
                <div className="block">
                  <p className="mb-2 text-sm font-semibold text-stone-700">Email address</p>
                  <div aria-label={`Email address: ${formData.email}. Read only.`} className="flex min-h-12 items-center gap-3 rounded-lg bg-stone-50 px-4">
                    <AuthProviderIcon provider={authProvider} className="h-5 w-5 shrink-0" />
                    <span className="min-w-0 flex-1 select-none truncate text-sm text-stone-400">{formData.email}</span>
                    {/* <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-stone-200/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-stone-500">
                      <LockKeyhole aria-hidden="true" className="h-3 w-3" /> Locked
                    </span> */}
                  </div>
                  <p className="mt-2 text-xs text-stone-500">Your sign-in email is managed by {providerLabel}.</p>
                </div>
                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-sm font-semibold text-stone-700">Short bio</span>
                  <textarea value={formData.bio} onChange={(event) => setFormData((current) => ({ ...current, bio: event.target.value }))} placeholder="Tell readers what you write about and what you do." className="field-control min-h-32 resize-y" />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-stone-700">Avatar URL</span>
                  <input value={formData.avatar} onChange={(event) => setFormData((current) => ({ ...current, avatar: event.target.value }))} placeholder="https://example.com/photo.jpg" className="field-control" />
                </label>
                <div className="sm:col-span-2">
                  <p className="mb-2 text-sm font-semibold text-stone-700">Topics you follow</p>
                  <p className="mb-4 text-xs text-stone-500">Choose up to eight topics that match what you want to read and write about.</p>
                  <div className="flex flex-wrap gap-2">
                    {availableCategories.map((category) => {
                      const selected = formData.interests.includes(category.name);
                      return <button key={category.slug} type="button" aria-pressed={selected} onClick={() => setFormData((current) => ({ ...current, interests: selected ? current.interests.filter((item) => item !== category.name) : current.interests.length < 8 ? [...current.interests, category.name] : current.interests }))} className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${selected ? "bg-orange-600 text-white" : "bg-stone-100 text-stone-700 hover:bg-orange-50 hover:text-orange-800"}`}>{category.name}</button>;
                    })}
                  </div>
                </div>
              </div>
            </section>

            <section id="links" className="scroll-mt-36 pt-14 sm:pt-16">
              <p className="text-sm font-semibold text-orange-700">Social presence</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-stone-950">Where else readers can find you</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600">Add only the profiles you actively use. Empty links stay hidden from your public page.</p>
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {socialFields.map((field) => (
                  <label key={field.key} className={field.key === "website" ? "block sm:col-span-2" : "block"}>
                    <span className="mb-2 block text-sm font-semibold text-stone-700">{field.label}</span>
                    <input
                      value={formData.socialLinks[field.key]}
                      onChange={(event) => setFormData((current) => ({ ...current, socialLinks: { ...current.socialLinks, [field.key]: event.target.value } }))}
                      placeholder={field.placeholder}
                      className="field-control"
                    />
                  </label>
                ))}
              </div>
              <div className="mt-8 flex justify-end">
                <button type="button" onClick={handleSaveSettings} disabled={isSaving} className="primary-action gap-2 bg-orange-600 hover:bg-orange-700">
                  <Save className="h-4 w-4" /> {isSaving ? "Saving changes..." : "Save profile changes"}
                </button>
              </div>
            </section>

            <section id="security" className="scroll-mt-36 pt-14 sm:pt-16">
              <p className="text-sm font-semibold text-orange-700">Account security</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-stone-950">Password and sign-in</h2>
              {isSocialAccount ? (
                <div className="mt-7 flex gap-4 rounded-xl bg-stone-100 p-5">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                  <div>
                    <p className="text-sm font-semibold text-stone-900">Managed by {authProvider}</p>
                    <p className="mt-1 text-sm leading-6 text-stone-600">Your password is managed by your connected {authProvider} account. Continue using that provider to sign in securely.</p>
                  </div>
                </div>
              ) : (
                <div className="mt-8 grid gap-5 sm:grid-cols-2">
                  <PasswordField
                    label="Current password"
                    autoComplete="current-password"
                    value={passwordData.oldPassword}
                    onChange={(event) => setPasswordData((current) => ({ ...current, oldPassword: event.target.value }))}
                  />
                  <PasswordField
                    label="New password"
                    autoComplete="new-password"
                    value={passwordData.newPassword}
                    onChange={(event) => setPasswordData((current) => ({ ...current, newPassword: event.target.value }))}
                  />
                  {requiresOtp && (
                    <label className="block sm:col-span-2">
                      <span className="mb-2 block text-sm font-semibold text-stone-700">Email verification code</span>
                      <input value={passwordData.otp} onChange={(event) => setPasswordData((current) => ({ ...current, otp: event.target.value }))} className="field-control" />
                    </label>
                  )}
                  <div className="sm:col-span-2">
                    <button type="button" onClick={requiresOtp ? handlePasswordStepTwo : handlePasswordStepOne} disabled={isPasswordSubmitting} className="secondary-action">
                      {isPasswordSubmitting ? "Please wait..." : requiresOtp ? "Verify code and update password" : "Send verification code"}
                    </button>
                  </div>
                </div>
              )}
            </section>
          </main>
        </div>
      </div>
    </section>
  );
}
