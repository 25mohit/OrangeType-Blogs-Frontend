"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, PenSquare, User, X } from "lucide-react";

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
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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
    };

    window.addEventListener("click", handleClickOutside);

    return () => {
      window.removeEventListener("storage", syncAuthState);
      window.removeEventListener("orangetype-auth-change", syncAuthState);
      window.removeEventListener("click", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isSidebarOpen]);

  const links = isLoggedIn ? userLinks : guestLinks;
  const sidebarLinks = isLoggedIn ? [...userLinks, ...menuLinks] : guestLinks;

  return (
    <header className="sticky top-0 z-50 border-b border-white/60 bg-white/80 backdrop-blur-xl">
      <div className="page-shell flex items-center justify-between py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange text-white shadow-glow">
            <PenSquare className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-xl font-semibold text-ink">OrangeType Blogs</p>
            <p className="text-sm text-slate-500">Typing, software, computers, and creator ideas</p>
          </div>
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-medium text-slate-700 lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-orange">
              {link.label}
            </Link>
          ))}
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
          onClick={() => setIsSidebarOpen(true)}
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:border-orange hover:text-orange lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close navigation menu overlay"
              className="fixed inset-0 z-[60]! bg-slate-950/45 backdrop-blur-md lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14, ease: "easeOut" }}
              onClick={() => setIsSidebarOpen(false)}
            />
            <motion.aside
              className="fixed right-0 top-0 z-[70] flex h-dvh w-[86vw] max-w-[360px] flex-col overflow-hidden rounded-l-[2rem] border-l border-white/60 bg-white/95 shadow-[0_20px_60px_rgba(15,23,42,0.24)] backdrop-blur-xl lg:hidden"
              initial={{ x: "100%", opacity: 0.9 }}
              animate={{ x: 0 }}
              exit={{ x: "100%", opacity: 0.98 }}
              transition={{ type: "tween", duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 py-5">
                <div>
                  <p className="font-display text-2xl font-semibold text-ink">OrangeType Blogs</p>
                  <p className="text-sm text-slate-500">Explore and publish smarter writing</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 text-slate-700 transition hover:border-orange hover:text-orange"
                  aria-label="Close navigation menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto bg-gradient-to-b from-white via-white to-sand/40 px-5 py-6">
                <div className="space-y-3">
                  {sidebarLinks.map((link, index) => (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ delay: 0.04 * index, duration: 0.22 }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setIsSidebarOpen(false)}
                        className="block rounded-2xl border border-slate-200/80 bg-white px-4 py-4 text-base font-semibold text-slate-700 shadow-sm transition hover:border-orange hover:bg-orange/5 hover:text-orange"
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  ))}
                </div>
                {!isLoggedIn && (
                  <motion.div
                    className="mt-8 rounded-3xl border border-white/70 bg-gradient-to-br from-orange/10 via-amber-50 to-sky/10 p-5 shadow-sm"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 18 }}
                    transition={{ delay: 0.18, duration: 0.24 }}
                  >
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange">Join the platform</p>
                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      Register to publish typing guides, software explainers, and computer-focused blog posts.
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
