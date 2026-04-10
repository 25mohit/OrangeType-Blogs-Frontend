"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, ChevronDown, Menu, Search, User, X } from "lucide-react";
import { Logo } from "./branding/logo";
import { BlogSearch } from "./blog-search";
import { getNotifications, markNotificationRead } from "@/lib/api";
import { NotificationItem } from "@/lib/types";

const guestLinks = [
  { href: "/write", label: "Write" },
  { href: "/register", label: "Register" },
  { href: "/login", label: "Login" }
];

const userLinks = [
  { href: "/write", label: "Write" }
];

const menuLinks = [
  { href: "/profile", label: "Profile" },
  { href: "/account-settings", label: "Account Settings" }
];

export function SiteHeader() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [processingNotificationId, setProcessingNotificationId] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncAuthState = () => {
      setIsLoggedIn(Boolean(window.localStorage.getItem("orangetype_token")));
    };

    syncAuthState();
    window.addEventListener("storage", syncAuthState);
    window.addEventListener("orangetype-auth-change", syncAuthState);

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };

    window.addEventListener("click", handleClickOutside);

    return () => {
      window.removeEventListener("storage", syncAuthState);
      window.removeEventListener("orangetype-auth-change", syncAuthState);
      window.removeEventListener("click", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      return;
    }
    const authToken = token;

    async function loadNotifications() {
      try {
        const result = await getNotifications(authToken);
        setNotifications(result.notifications || []);
        setUnreadCount(result.unreadCount || 0);
      } catch {
        // Ignore transient fetch issues.
      }
    }

    loadNotifications();
    const intervalId = window.setInterval(loadNotifications, 20000);

    return () => window.clearInterval(intervalId);
  }, [isLoggedIn]);

  useEffect(() => {
    if (isSidebarOpen || isSearchModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isSidebarOpen, isSearchModalOpen]);

  const links = isLoggedIn ? userLinks : guestLinks;
  const sidebarLinks = isLoggedIn ? [...userLinks, ...menuLinks] : guestLinks;
  const sidebarCloseEase = [0.4, 0, 1, 1] as const;
  const sidebarOpenEase = [0.22, 1, 0.36, 1] as const;
  const sidebarVariants = {
    closed: {
      x: "100%",
      transition: {
        duration: 0.24,
        ease: sidebarCloseEase
      }
    },
    open: {
      x: 0,
      transition: {
        duration: 0.3,
        ease: sidebarOpenEase
      }
    }
  };

  const itemVariants = {
    closed: { opacity: 0, x: 24 },
    open: (index: number) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: 0.05 + index * 0.04,
        duration: 0.22,
        ease: sidebarOpenEase
      }
    })
  };

  async function handleNotificationClick(notification: NotificationItem) {
    const token = window.localStorage.getItem("orangetype_token");

    if (token && !notification.isRead) {
      setProcessingNotificationId(notification._id);
      try {
        await markNotificationRead(notification._id, token);
        setNotifications((current) =>
          current.map((item) => (item._id === notification._id ? { ...item, isRead: true } : item))
        );
        setUnreadCount((count) => Math.max(0, count - 1));
      } catch {
        // Continue navigation even if read state update fails.
      } finally {
        setProcessingNotificationId("");
      }
    }

    setIsNotificationsOpen(false);
    if ((notification.type === "comment" || notification.type === "like" || notification.type === "favorite") && notification.blog?.slug) {
      router.push(`/blog/${notification.blog.slug}`);
      return;
    }

    router.push(`/u/${notification.actor.publicId}`);
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/60 bg-white/80 backdrop-blur-xl">
        <div className="page-shell grid grid-cols-[auto_1fr_auto] items-center gap-3 py-4">
          <Link href="/" className="flex font-display items-center gap-2 sm:gap-3 text-lg font-bold sm:text-xl">
            <Logo className="h-full w-[7.5rem] sm:w-40" />
            <span className="truncate text-lg leading-none sm:text-xl">Blogs</span>
          </Link>
          <div className="hidden w-full justify-center px-4 lg:flex">
            <BlogSearch className="w-full max-w-md xl:max-w-lg" />
          </div>
          <div className="flex items-center gap-3 justify-self-end">
            <nav className="hidden items-center gap-5 text-sm font-medium text-slate-700 md:flex">
              {links.map((link) => (
                <Link key={link.href} href={link.href} className="transition hover:text-orange">
                  {link.label}
                </Link>
              ))}
              {isLoggedIn && (
                <div className="relative" ref={notificationRef}>
                  <button
                    type="button"
                    onClick={() => setIsNotificationsOpen((current) => !current)}
                    className="relative flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-orange hover:text-orange"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-rose-500" />
                    )}
                  </button>
                  {isNotificationsOpen && (
                    <div className="absolute right-0 top-14 w-[min(24rem,88vw)] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                      <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                        Notifications
                      </p>
                      {notifications.length === 0 ? (
                        <p className="rounded-xl px-3 py-3 text-sm text-slate-600">No notifications yet.</p>
                      ) : (
                        <div className="max-h-96 space-y-1 overflow-y-auto">
                          {notifications.map((notification) => (
                            <button
                              key={notification._id}
                              type="button"
                              onClick={() => handleNotificationClick(notification)}
                              disabled={processingNotificationId === notification._id}
                              className="flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-orange/5 disabled:pointer-events-none disabled:opacity-60"
                            >
                              <span
                                className={`mt-2 h-2.5 w-2.5 rounded-full ${
                                  notification.isRead ? "bg-transparent" : "bg-rose-500"
                                }`}
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block text-sm font-medium text-slate-800">{notification.message}</span>
                                <span className="mt-1 block text-xs text-slate-500">
                                  {new Date(notification.createdAt).toLocaleString()}
                                </span>
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
              {isLoggedIn && (
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setIsMenuOpen((current) => !current)}
                    className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-slate-700 transition hover:border-orange hover:text-orange"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange/10 text-orange">
                      <User className="h-4 w-4" />
                    </span>
                    <ChevronDown className="h-4 w-4" />
                  </button>
                  {isMenuOpen && (
                    <div className="absolute right-0 top-14 min-w-52 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                      {menuLinks.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setIsMenuOpen(false)}
                          className="block rounded-xl px-4 py-3 text-sm text-slate-700 transition hover:bg-orange/5 hover:text-orange"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </nav>
            <button
              type="button"
              onClick={() => setIsSearchModalOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:border-orange hover:text-orange lg:hidden"
              aria-label="Open search"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:border-orange hover:text-orange md:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isSearchModalOpen && (
          <motion.div
            className="fixed inset-0 z-[130] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
              aria-label="Close search"
              onClick={() => setIsSearchModalOpen(false)}
            />
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative mx-4 mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_24px_70px_rgba(15,23,42,0.24)]"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-600">Search Blogs</p>
                <button
                  type="button"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:border-orange hover:text-orange"
                  onClick={() => setIsSearchModalOpen(false)}
                  aria-label="Close search modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <BlogSearch className="w-full" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            className="fixed inset-0 z-[120] md:hidden"
            initial="closed"
            animate="open"
            exit="closed"
          >
            <motion.button
              type="button"
              aria-label="Close navigation menu overlay"
              className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
              variants={{
                closed: { opacity: 0 },
                open: { opacity: 1, transition: { duration: 0.22, ease: "easeOut" } }
              }}
              onClick={() => setIsSidebarOpen(false)}
            />
            <motion.aside
              className="absolute right-0 top-0 flex h-screen w-[min(20rem,82vw)] flex-col overflow-hidden bg-white shadow-[0_24px_80px_rgba(15,23,42,0.24)]"
              variants={sidebarVariants}
              style={{ willChange: "transform" }}
            >
              <div className="border-b border-slate-200 bg-white px-5 py-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-display text-[2rem] font-semibold leading-none text-ink">OrangeType Blogs</p>
                    <p className="mt-2 text-sm text-slate-500">Explore and publish smarter writing</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsSidebarOpen(false)}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:border-orange hover:text-orange"
                    aria-label="Close navigation menu"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto bg-white px-5 py-6">
                <div className="space-y-3">
                  {sidebarLinks.map((link, index) => (
                    <motion.div key={link.href} custom={index} variants={itemVariants}>
                      <Link
                        href={link.href}
                        onClick={() => setIsSidebarOpen(false)}
                        className="block rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-base font-semibold text-slate-700 transition hover:border-orange hover:bg-orange/5 hover:text-orange"
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  ))}
                </div>
                {!isLoggedIn && (
                  <motion.div
                    custom={sidebarLinks.length}
                    variants={itemVariants}
                    className="mt-8 rounded-3xl bg-gradient-to-br from-orange/10 via-amber-50 to-sky/10 p-5"
                  >
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange">Join the platform</p>
                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      Register to publish typing guides, software explainers, and computer-focused blog posts.
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
