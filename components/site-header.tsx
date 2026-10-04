"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Menu, Search, UserRound, X } from "lucide-react";
import { signOut } from "next-auth/react";
import { Logo } from "./branding/logo";
import { BlogSearch } from "./blog-search";
import { NotificationContent } from "./notification-content";
import { getNotifications, logoutUser, markNotificationRead } from "@/lib/api";
import type { NotificationItem } from "@/lib/types";

const publicLinks = [
  { href: "/latest-posts", label: "Latest" },
  { href: "/most-viewed-posts", label: "Popular" },
];

export function SiteHeader() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const accountRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncAuth = () => setIsLoggedIn(Boolean(window.localStorage.getItem("orangetype_token")));
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) setIsMenuOpen(false);
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) setIsNotificationsOpen(false);
    };

    syncAuth();
    window.addEventListener("storage", syncAuth);
    window.addEventListener("orangetype-auth-change", syncAuth);
    window.addEventListener("click", closeOnOutsideClick);
    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("orangetype-auth-change", syncAuth);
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
      <header className={`pointer-events-none fixed inset-x-0 top-0 z-[100] transition-colors duration-200 ${isScrolled ? "px-3 sm:px-5" : "border-b border-stone-200 bg-[#fcfbf9]/95 backdrop-blur-md"}`}>
        <div className={`pointer-events-auto mx-auto flex w-full max-w-7xl items-center justify-between gap-5 py-2 transition-[min-height,border-radius,box-shadow,background-color,padding,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isScrolled ? "navbar-floating mt-3 min-h-16 rounded-full border border-stone-200 bg-white/95 px-5 shadow-[0_14px_38px_rgba(28,25,23,0.15)] backdrop-blur-md sm:px-8" : "min-h-[76px] px-4 sm:px-6 lg:px-8"}`}>
          <div className="flex min-w-0 items-center gap-7">
            <Link href="/" aria-label="OrangeType home" className="shrink-0">
              <Logo className="h-9 w-auto" />
            </Link>

            <button type="button" onClick={() => setIsSearchOpen(true)} className="hidden h-10 w-64 items-center gap-2.5 rounded-full bg-stone-100 px-4 text-left text-sm text-stone-500 transition-colors hover:bg-stone-200/70 lg:inline-flex" aria-label="Search stories">
              <Search aria-hidden="true" className="h-[17px] w-[17px] shrink-0" />
              <span>Search stories and writers</span>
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
                <div className="relative hidden md:block" ref={notificationRef}>
                  <button type="button" onClick={() => setIsNotificationsOpen((open) => !open)} className="relative flex h-10 w-10 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100 hover:text-stone-950" aria-label={unreadCount ? `${unreadCount} unread notifications` : "Notifications"} aria-expanded={isNotificationsOpen}>
                    <Bell aria-hidden="true" className="h-5 w-5" />
                    {unreadCount > 0 && <span className="absolute right-1 top-1 min-w-4 rounded-full bg-orange-600 px-1 text-center text-[9px] font-bold leading-4 text-white">{unreadCount > 9 ? "9+" : unreadCount}</span>}
                  </button>
                  {isNotificationsOpen && (
                    <div className="absolute right-0 top-12 w-[min(25rem,90vw)] rounded-xl border border-stone-200 bg-white p-2 shadow-[0_18px_50px_rgba(28,25,23,0.16)]">
                      <div className="flex items-center justify-between px-3 py-2"><p className="text-sm font-semibold text-stone-900">Notifications</p><span className="text-xs text-stone-500">{unreadCount} unread</span></div>
                      {notifications.length ? (
                        <div className="max-h-96 space-y-1 overflow-y-auto">{notifications.slice(0, 6).map((notification) => <button key={notification._id} type="button" onClick={() => openNotification(notification)} className={`w-full rounded-lg p-3 text-left hover:bg-stone-50 ${notification.isRead ? "" : "bg-orange-50"}`}><NotificationContent notification={notification} compact /></button>)}</div>
                      ) : <p className="px-3 py-5 text-sm text-stone-500">No notifications yet.</p>}
                      <Link href="/notifications" onClick={() => setIsNotificationsOpen(false)} className="mt-2 block border-t border-stone-100 px-3 py-3 text-center text-sm font-semibold text-orange-700">View all notifications</Link>
                    </div>
                  )}
                </div>

                <div className="relative hidden md:block" ref={accountRef}>
                  <button type="button" onClick={() => setIsMenuOpen((open) => !open)} className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-600 text-white" aria-label="Open account menu" aria-expanded={isMenuOpen}><UserRound aria-hidden="true" className="h-[18px] w-[18px]" /></button>
                  {isMenuOpen && (
                    <div className="absolute right-0 top-12 w-56 rounded-xl border border-stone-200 bg-white p-2 shadow-[0_18px_50px_rgba(28,25,23,0.16)]">
                      <Link href="/profile" onClick={() => setIsMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm text-stone-700 hover:bg-stone-50">Your workspace</Link>
                      <Link href="/account-settings" onClick={() => setIsMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm text-stone-700 hover:bg-stone-50">Account settings</Link>
                      <button type="button" onClick={handleLogout} className="mt-1 block w-full border-t border-stone-100 px-3 py-3 text-left text-sm text-red-700">Sign out</button>
                    </div>
                  )}
                </div>
              </>
            )}

            <button type="button" onClick={() => setIsMobileOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-lg text-stone-700 hover:bg-stone-100 md:hidden" aria-label="Open navigation"><Menu aria-hidden="true" className="h-5 w-5" /></button>
          </div>
        </div>
      </header>

      {isSearchOpen && (
        <div className="fixed inset-0 z-[130] flex items-start justify-center px-4 pt-[clamp(5.5rem,12vh,9rem)]">
          <button type="button" className="absolute inset-0 bg-stone-950/55 backdrop-blur-sm" onClick={() => setIsSearchOpen(false)} aria-label="Close search" />
          <div role="dialog" aria-modal="true" aria-labelledby="search-dialog-title" className="relative w-full max-w-2xl rounded-2xl border border-stone-200 bg-white p-5 shadow-[0_24px_70px_rgba(28,25,23,0.24)] sm:p-6">
            <div className="mb-4 flex items-center justify-between"><p id="search-dialog-title" className="text-sm font-semibold text-stone-900">Search OrangeType</p><button type="button" onClick={() => setIsSearchOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100" aria-label="Close search"><X className="h-4 w-4" /></button></div>
            <BlogSearch className="w-full" autoFocus />
          </div>
        </div>
      )}

      {isMobileOpen && (
        <div className="fixed inset-0 z-[120] md:hidden">
          <button type="button" className="absolute inset-0 bg-stone-950/50" onClick={() => setIsMobileOpen(false)} aria-label="Close navigation" />
          <aside role="dialog" aria-modal="true" aria-label="Mobile navigation" className="absolute right-0 top-0 flex h-full w-[min(22rem,88vw)] flex-col bg-[#fcfbf9] p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-5"><span className="font-display text-xl font-bold text-stone-950">Menu</span><button type="button" onClick={() => setIsMobileOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-stone-100" aria-label="Close menu"><X className="h-5 w-5" /></button></div>
            <nav className="flex-1 py-6" aria-label="Mobile navigation links">
              {[...publicLinks, { href: "/write", label: "Write a story" }, ...(isLoggedIn ? [{ href: "/profile", label: "Your workspace" }, { href: "/notifications", label: "Notifications" }, { href: "/account-settings", label: "Account settings" }] : [{ href: "/login", label: "Sign in" }, { href: "/register", label: "Join OrangeType" }])].map((link) => <Link key={link.href} href={link.href} onClick={() => setIsMobileOpen(false)} className="block border-b border-stone-200 py-4 font-display text-2xl font-bold text-stone-900">{link.label}</Link>)}
            </nav>
            {isLoggedIn && <button type="button" onClick={handleLogout} className="border-t border-stone-200 py-4 text-left text-sm font-semibold text-red-700">Sign out</button>}
          </aside>
        </div>
      )}
    </>
  );
}
