"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, ChevronDown, Menu, PlusCircle, Search, User, X } from "lucide-react";
import { Logo } from "./branding/logo";
import { BlogSearch } from "./blog-search";
import { getNotifications, markNotificationRead } from "@/lib/api";
import moment from "moment";
import { NotificationItem } from "@/lib/types";

const guestLinks = [
  { href: "/login", label: "Login" },
  { href: "/register", label: "Sign Up" }
];

const userLinks: { href: string; label: string }[] = [];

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

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsNotificationsOpen(false);
        setIsMenuOpen(false);
        setIsSearchModalOpen(false);
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  const links = isLoggedIn ? userLinks : guestLinks;
  const sidebarLinks = isLoggedIn
    ? [
      { href: "/write", label: "Write a Story" },
      { href: "/notifications", label: `Notifications ${unreadCount > 0 ? `(${unreadCount})` : ""}` },
      ...userLinks,
      ...menuLinks
    ]
    : guestLinks;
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
      {/* Invisible spacer to maintain layout height since header is now fixed */}
      <div className="h-20 w-full" />

      <header className="fixed top-0 left-0 right-0 z-[100] flex justify-center px-10 max-lg:px-2 pointer-events-none">
        <motion.div
          initial={false}
          animate={{
            y: isScrolled ? 12 : 0,
            width: isScrolled ? "min(100%, 1280px)" : "100%",
            borderRadius: isScrolled ? "999px" : "0px",
            paddingLeft: isScrolled ? "2rem" : "1.5rem",
            paddingRight: isScrolled ? "2rem" : "1.5rem",
          }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className={`
            pointer-events-auto flex h-20 w-full items-center justify-between gap-8 glass-panel
            ${isScrolled
              ? "!shadow-lg border !border-slate-100"
              : "border-none shadow-none !border-0 !shadow-none"
            }
          `}
        >
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <Logo className="h-9 w-auto" />
            <span className="hidden text-2xl text-orange-600 tracking-tighter font-display sm:block">
              Blogs
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <div className="hidden lg:block">
              <BlogSearch className="w-64" />
            </div>

            <button
              type="button"
              onClick={() => setIsSearchModalOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:border-brand hover:text-brand lg:hidden"
              aria-label="Open search"
            >
              <Search className="h-5 w-5" />
            </button>

            {!isLoggedIn && (
              <div className="hidden items-center gap-2 md:flex">
                <Link
                  href="/write"
                  className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:text-brand"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Write</span>
                </Link>
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm font-semibold text-slate-600 transition hover:text-brand"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition hover:bg-slate-800 hover:shadow-slate-900/20"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {isLoggedIn && (
              <div className="flex items-center gap-3">
                <Link
                  href="/write"
                  className="hidden lg:flex items-center gap-2 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-brand"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Write</span>
                </Link>

                <div className="relative" ref={notificationRef}>
                  <button
                    type="button"
                    onClick={() => setIsNotificationsOpen((current) => !current)}
                    className="relative px-3 py-2 text-slate-600 transition hover:text-brand md:block hidden"
                    aria-label="Toggle notifications"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-orange-600 ring-2 ring-white" />
                    )}
                  </button>
                  <AnimatePresence>
                    {isNotificationsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        className="absolute right-0 top-12 w-[min(24rem,88vw)] origin-top-right rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-2xl backdrop-blur-xl"
                      >
                        <p className="px-3 pb-2 pt-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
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
                                className="flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-brand/5 disabled:pointer-events-none disabled:opacity-60"
                              >
                                <span
                                  className={`mt-2 h-2.5 w-2.5 rounded-full ${notification.isRead ? "bg-transparent" : "bg-rose-500"
                                    }`}
                                />
                                <span className="min-w-0 flex-1">
                                  <span className="block text-sm font-medium text-slate-800">{notification.message}</span>
                                  <span className="mt-1 block text-xs text-slate-500">
                                    {moment(notification.createdAt).fromNow()}
                                  </span>
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="relative hidden md:block" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setIsMenuOpen((current) => !current)}
                    className="flex items-center gap-2 px-3 py-2 text-slate-600 transition hover:text-brand"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-600 text-white shadow-lg shadow-orange-500/20">
                      <User className="h-[18px] w-[18px]" />
                    </span>
                  </button>
                  <AnimatePresence>
                    {isMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        className="absolute right-0 top-12 min-w-52 origin-top-right rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-2xl backdrop-blur-xl"
                      >
                        {menuLinks.map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setIsMenuOpen(false)}
                            className="block rounded-xl px-4 py-3 text-sm text-slate-700 transition hover:bg-brand/5 hover:text-brand"
                          >
                            {link.label}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:border-brand hover:text-brand md:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </motion.div>
      </header>

      <AnimatePresence>
        {isSearchModalOpen && (
          <motion.div
            className="fixed inset-0 z-[130]"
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
              transition={{ duration: 0.15 }}
              className="relative mx-4 mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_24px_70px_rgba(15,23,42,0.24)]"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-600">Search Blogs</p>
                <button
                  type="button"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:border-brand hover:text-brand"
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
                open: { opacity: 1, transition: { duration: 0.15, ease: "easeOut" } }
              }}
              onClick={() => setIsSidebarOpen(false)}
            />
            <motion.aside
              className="absolute right-0 top-0 flex h-screen w-[min(20rem,82vw)] flex-col overflow-hidden bg-white shadow-[0_24px_80px_rgba(15,23,42,0.24)]"
              variants={sidebarVariants}
              style={{ willChange: "transform" }}
            >
              <div className="px-5 pt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:border-brand hover:text-brand"
                  aria-label="Close navigation menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto bg-white px-5 py-6">
                <div className="space-y-3">
                  {sidebarLinks.map((link, index) => (
                    <motion.div key={link.href} custom={index} variants={itemVariants}>
                      <Link
                        href={link.href}
                        onClick={() => setIsSidebarOpen(false)}
                        className="block rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-base font-semibold text-slate-700 transition hover:border-brand hover:bg-brand/5 hover:text-brand"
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
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Join the platform</p>
                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      Register to publish typing guides, software explainers, and computer-focused blog posts.
                    </p>
                  </motion.div>
                )}
              </div>
              <Link href="https://whiteunicorn.in" target="_blank" className="px-5 pb-5 text-center text-xs text-slate-600">
                Developed by WhiteUnicorn
              </Link>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
