"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Menu, Search, UserRound, X } from "lucide-react";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "./branding/logo";
import { BlogSearch } from "./blog-search";
import { NotificationContent } from "./notification-content";
import { getNotifications, getProfile, logoutUser, markNotificationRead } from "@/lib/api";
import type { NotificationItem } from "@/lib/types";

const publicLinks = [
  { href: "/latest-posts", label: "Latest" },
  { href: "/most-viewed-posts", label: "Popular" },
];

/* User-provided avatar URLs may come from hosts outside next/image's allowlist. */
/* eslint-disable @next/next/no-img-element */
function AccountAvatarImage({ src, onError }: { src: string; onError: () => void }) {
  return <img src={src} alt="" width={40} height={40} referrerPolicy="no-referrer" className="h-10 w-10 object-cover" onError={onError} />;
}
/* eslint-enable @next/next/no-img-element */

export function SiteHeader() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [accountAvatar, setAccountAvatar] = useState("");
  const [accountAvatarError, setAccountAvatarError] = useState(false);
  const [accountName, setAccountName] = useState("");
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const accountRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isDisposed = false;
    const syncAuth = () => {
      const token = window.localStorage.getItem("orangetype_token");
      setIsLoggedIn(Boolean(token));

      if (!token) {
        setAccountAvatar("");
        setAccountAvatarError(false);
        setAccountName("");
        return;
      }

      void getProfile(token, { page: 1, limit: 1 })
        .then((profile) => {
          if (isDisposed) return;
          setAccountAvatar(profile.user.avatar || "");
          setAccountAvatarError(false);
          setAccountName(profile.user.name || "");
        })
        .catch(() => {
          if (isDisposed) return;
          setAccountAvatar("");
          setAccountAvatarError(false);
          setAccountName("");
        });
    };
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) setIsMenuOpen(false);
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) setIsNotificationsOpen(false);
    };

    syncAuth();
    window.addEventListener("storage", syncAuth);
    window.addEventListener("orangetype-auth-change", syncAuth);
    window.addEventListener("orangetype-profile-change", syncAuth);
    window.addEventListener("click", closeOnOutsideClick);
    return () => {
      isDisposed = true;
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("orangetype-auth-change", syncAuth);
      window.removeEventListener("orangetype-profile-change", syncAuth);
      window.removeEventListener("click", closeOnOutsideClick);
    };
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    const token = window.localStorage.getItem("orangetype_token");
    if (!token) return;

    async function loadNotifications() {
      try {
        const result = await getNotifications(token as string);
        setNotifications(result.notifications || []);
        setUnreadCount(result.unreadCount || 0);
      } catch {
        // A transient notification failure should not interrupt navigation.
      }
    }

    void loadNotifications();
    const interval = window.setInterval(loadNotifications, 20000);
    return () => window.clearInterval(interval);
  }, [isLoggedIn]);

  useEffect(() => {
    const hasOverlay = isMobileOpen || isSearchOpen;
    document.body.style.overflow = hasOverlay ? "hidden" : "";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsMobileOpen(false);
      setIsSearchOpen(false);
      setIsMenuOpen(false);
      setIsNotificationsOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isMobileOpen, isSearchOpen]);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 20);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  function openNotification(notification: NotificationItem) {
    const token = window.localStorage.getItem("orangetype_token");
    if (token && !notification.isRead) {
      setNotifications((items) => items.map((item) => item._id === notification._id ? { ...item, isRead: true } : item));
      setUnreadCount((count) => Math.max(0, count - 1));
      void markNotificationRead(notification._id, token).catch(() => undefined);
    }
    setIsNotificationsOpen(false);
    if (notification.blog?.slug && notification.type !== "follow") router.push(`/blog/${notification.blog.slug}`);
    else router.push(`/u/${notification.actor.publicId}`);
  }

  async function handleLogout() {
    await Promise.allSettled([logoutUser(), signOut({ redirect: false })]);
    window.localStorage.removeItem("orangetype_token");
    window.dispatchEvent(new Event("orangetype-auth-change"));
    setIsMenuOpen(false);
    setIsMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <div className="h-[76px]" />
      <header className={`pointer-events-none fixed inset-x-0 top-0 z-[100] transition-colors duration-200 ${isScrolled ? "px-3 sm:px-5" : "bg-[#fcfbf9]/95 backdrop-blur-md"}`}>
        {isScrolled && <div aria-hidden="true" className="navbar-scroll-edge" />}
        <div className={`pointer-events-auto relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-5 transition-[min-height,border-radius,box-shadow,background-color,padding,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isScrolled ? "navbar-floating mt-3 min-h-[82px] rounded-full px-5 py-3 sm:px-8" : "min-h-[76px] px-4 py-2 sm:px-6 lg:px-8"}`}>
          <div className="flex min-w-0 items-center gap-7">
            <Link href="/" aria-label="OrangeType Blogs home" className="inline-flex shrink-0 items-center gap-2.5">
              <Logo className="h-9 w-auto" />
              <span className="font-display text-xl leading-none text-orange-700 sm:text-2xl">Blogs</span>
            </Link>

            <button type="button" onClick={() => setIsSearchOpen(true)} className={`hidden h-10 w-64 items-center gap-2.5 rounded-full px-4 text-left text-sm text-stone-600 transition-colors lg:inline-flex ${isScrolled ? "bg-stone-950/[0.055] hover:bg-stone-950/[0.085]" : "bg-stone-100 hover:bg-stone-200/70"}`} aria-label="Search stories">
              <Search aria-hidden="true" className="h-[17px] w-[17px] shrink-0" />
              <span>Search stories</span>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => setIsSearchOpen(true)} className="inline-flex h-10 w-10 items-center justify-center rounded-full text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-950 lg:hidden" aria-label="Search stories">
              <Search aria-hidden="true" className="h-[18px] w-[18px]" />
            </button>

            <Link href="/write" className="hidden h-10 items-center px-3 text-sm font-medium text-stone-700 transition-colors hover:text-stone-950 sm:inline-flex">
              Write a story
            </Link>

            {!isLoggedIn ? (
              <div className="hidden items-center gap-2 md:flex">
                <Link href="/login" className="px-2 py-2 text-sm font-medium text-stone-600 hover:text-stone-950">Sign in</Link>
                <Link href="/register" className="rounded-full bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700">Get started</Link>
              </div>
            ) : (
              <>
                <div className="relative z-20 hidden shrink-0 md:block" ref={notificationRef}>
                  <button type="button" onClick={() => setIsNotificationsOpen((open) => !open)} className="relative flex h-10 w-10 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100 hover:text-stone-950 focus-visible:bg-orange-50 focus-visible:text-orange-700 focus-visible:outline-none" aria-label={unreadCount ? `${unreadCount} unread notifications` : "Notifications"} aria-expanded={isNotificationsOpen}>
                    <Bell aria-hidden="true" className="h-5 w-5" />
                    {unreadCount > 0 && <span className="absolute right-1 top-1 min-w-4 rounded-full bg-orange-600 px-1 text-center text-[9px] font-bold leading-4 text-white">{unreadCount > 9 ? "9+" : unreadCount}</span>}
                  </button>
                  <AnimatePresence initial={false}>
                  {isNotificationsOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96, y: -8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97, y: -6 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 top-[calc(100%+0.75rem)] z-40 w-[min(23rem,calc(100vw-2rem))] origin-top-right rounded-xl bg-white p-2.5 shadow-[0_18px_50px_rgba(28,25,23,0.16)]"
                    >
                      <div className="flex items-center justify-between px-2.5 pb-2.5 pt-1.5"><p className="text-sm font-semibold text-stone-900">Notifications</p><span className="text-xs text-stone-500">{unreadCount} unread</span></div>
                      {notifications.length ? (
                        <div className="no-scrollbar max-h-[22rem] space-y-1 overflow-y-auto overscroll-contain">{notifications.slice(0, 6).map((notification) => <button key={notification._id} type="button" onClick={() => openNotification(notification)} className={`flex w-full items-start gap-3 rounded-lg p-2.5 text-left transition-colors hover:bg-stone-100 ${notification.isRead ? "" : "bg-orange-50"}`}><NotificationContent notification={notification} compact /></button>)}</div>
                      ) : <p className="px-3 py-5 text-sm text-stone-500">No notifications yet.</p>}
                      <Link href="/notifications" onClick={() => setIsNotificationsOpen(false)} className="mt-2 block rounded-lg bg-orange-50 px-3 py-2.5 text-center text-sm font-semibold text-orange-700 transition-colors hover:bg-orange-100">View all notifications</Link>
                    </motion.div>
                  )}
                  </AnimatePresence>
                </div>

                <div className="relative z-50 hidden shrink-0 md:block" ref={accountRef}>
                  <button type="button" onClick={() => setIsMenuOpen((open) => !open)} className="relative z-50 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-orange-600 text-white" aria-label={accountName ? `Open ${accountName}'s account menu` : "Open account menu"} aria-expanded={isMenuOpen}>
                    {accountAvatar && !accountAvatarError ? (
                      <AccountAvatarImage src={accountAvatar} onError={() => { setAccountAvatarError(true); setAccountAvatar(""); }} />
                    ) : (
                      <span aria-hidden="true" className="font-display text-sm font-bold">{accountName ? accountName.slice(0, 2).toUpperCase() : <UserRound className="h-[18px] w-[18px]" />}</span>
                    )}
                  </button>
                  <AnimatePresence initial={false}>
                  {isMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96, y: -8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97, y: -6 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 top-[calc(100%+0.75rem)] z-40 w-56 origin-top-right rounded-xl bg-white p-2 shadow-[0_18px_50px_rgba(28,25,23,0.16)]"
                    >
                      <div className="space-y-1">
                        <Link href="/profile" onClick={() => setIsMenuOpen(false)} className="flex min-h-11 items-center rounded-lg px-3 text-sm text-stone-700 transition-colors hover:bg-stone-50">Your workspace</Link>
                        <Link href="/account-settings" onClick={() => setIsMenuOpen(false)} className="flex min-h-11 items-center rounded-lg px-3 text-sm text-stone-700 transition-colors hover:bg-stone-50">Account settings</Link>
                        <button type="button" onClick={handleLogout} className="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm text-red-700 transition-colors hover:bg-rose-50 focus-visible:bg-rose-50">Sign out</button>
                      </div>
                    </motion.div>
                  )}
                  </AnimatePresence>
                </div>
              </>
            )}

            <button type="button" onClick={() => setIsMobileOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-lg text-stone-700 hover:bg-stone-100 md:hidden" aria-label="Open navigation"><Menu aria-hidden="true" className="h-5 w-5" /></button>
          </div>
        </div>
      </header>

      <AnimatePresence initial={false}>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="fixed inset-0 z-[130] flex items-start justify-center px-3 pt-[clamp(3.5rem,8vh,6.5rem)] sm:px-5"
        >
          <button type="button" className="absolute inset-0 bg-stone-950/50 backdrop-blur-[7px]" onClick={() => setIsSearchOpen(false)} aria-label="Close search" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="search-dialog-title"
            initial={{ opacity: 0, scale: 0.97, y: -14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[calc(100vh-5rem)] w-full max-w-3xl origin-top overflow-y-auto rounded-[1.75rem] bg-[#fcfbf9] shadow-[0_32px_90px_rgba(28,25,23,0.32)]"
          >
            <div className="flex items-start justify-between gap-5 px-5 pb-5 pt-6 sm:px-8 sm:pb-6 sm:pt-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-700">OrangeType discovery</p>
                <h2 id="search-dialog-title" className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-stone-950 sm:text-3xl">Find your next useful idea.</h2>
                <p className="mt-2 text-sm leading-6 text-stone-500">Search published stories by title or keyword.</p>
              </div>
              <button type="button" onClick={() => setIsSearchOpen(false)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-100 text-stone-600 transition-colors hover:bg-stone-200 hover:text-stone-950" aria-label="Close search"><X aria-hidden="true" className="h-[18px] w-[18px]" /></button>
            </div>
            <BlogSearch className="px-5 pb-6 sm:px-8 sm:pb-8" autoFocus onNavigate={() => setIsSearchOpen(false)} />
            <div className="flex items-center justify-between bg-stone-100/70 px-5 py-3 text-xs text-stone-500 sm:px-8">
              <span>Use <kbd className="rounded-md bg-white px-1.5 py-1 font-sans text-[11px] text-stone-600 shadow-sm">↑</kbd> <kbd className="rounded-md bg-white px-1.5 py-1 font-sans text-[11px] text-stone-600 shadow-sm">↓</kbd> to navigate and Enter to open</span>
              <span className="hidden items-center gap-1.5 sm:flex"><kbd className="rounded-md bg-white px-2 py-1 font-sans text-[11px] text-stone-600 shadow-sm">Esc</kbd> to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
      {isMobileOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="fixed inset-0 z-[120] md:hidden"
        >
          <button type="button" className="absolute inset-0 bg-stone-950/50" onClick={() => setIsMobileOpen(false)} aria-label="Close navigation" />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-0 flex h-full w-[min(22rem,88vw)] flex-col bg-[#fcfbf9] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-5"><span className="font-display text-xl font-bold text-stone-950">Menu</span><button type="button" onClick={() => setIsMobileOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-stone-100" aria-label="Close menu"><X className="h-5 w-5" /></button></div>
            <nav className="flex-1 py-6" aria-label="Mobile navigation links">
              {[...publicLinks, { href: "/write", label: "Write a story" }, ...(isLoggedIn ? [{ href: "/profile", label: "Your workspace" }, { href: "/notifications", label: "Notifications" }, { href: "/account-settings", label: "Account settings" }] : [{ href: "/login", label: "Sign in" }, { href: "/register", label: "Join OrangeType" }])].map((link) => <Link key={link.href} href={link.href} onClick={() => setIsMobileOpen(false)} className="mb-1 block rounded-xl px-3 py-3 font-display text-2xl font-bold text-stone-900 hover:bg-stone-100">{link.label}</Link>)}
            </nav>
            {isLoggedIn && <button type="button" onClick={handleLogout} className="mt-3 rounded-xl px-3 py-4 text-left text-sm font-semibold text-red-700 transition-colors hover:bg-rose-50 focus-visible:bg-rose-50">Sign out</button>}
          </motion.aside>
        </motion.div>
      )}
      </AnimatePresence>
    </>
  );
}
