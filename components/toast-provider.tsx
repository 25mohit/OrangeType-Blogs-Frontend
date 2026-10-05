"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { AlertCircle, Check, Info, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

type ToastTone = "success" | "error" | "info";

type ToastInput = {
  message: string;
  tone?: ToastTone;
  duration?: number;
};

type ToastItem = Required<ToastInput> & { id: number };

type ToastContextValue = {
  showToast: (input: ToastInput | string) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const toneStyles: Record<ToastTone, { icon: typeof Check; iconClass: string }> = {
  success: { icon: Check, iconClass: "bg-emerald-100 text-emerald-700" },
  error: { icon: AlertCircle, iconClass: "bg-rose-100 text-rose-700" },
  info: { icon: Info, iconClass: "bg-orange-100 text-orange-700" }
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((input: ToastInput | string) => {
    const toastInput = typeof input === "string" ? { message: input } : input;
    const id = ++nextId.current;
    const toast: ToastItem = {
      id,
      message: toastInput.message,
      tone: toastInput.tone ?? "info",
      duration: toastInput.duration ?? 4200
    };

    setToasts((current) => [...current, toast].slice(-4));
    window.setTimeout(() => dismiss(id), toast.duration);
  }, [dismiss]);

  const value = useMemo<ToastContextValue>(() => ({
    showToast,
    success: (message) => showToast({ message, tone: "success" }),
    error: (message) => showToast({ message, tone: "error", duration: 5200 }),
    info: (message) => showToast({ message, tone: "info" })
  }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-4 top-32 z-[100] flex flex-col items-end gap-3 sm:left-auto sm:right-6 sm:w-[360px]"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const tone = toneStyles[toast.tone];
            const Icon = tone.icon;

            return (
              <motion.div
                layout
                key={toast.id}
                role={toast.tone === "error" ? "alert" : "status"}
                initial={{ opacity: 0, height: 0, x: 28, scale: 0.98 }}
                animate={{ opacity: 1, height: "auto", x: 0, scale: 1 }}
                exit={{ opacity: 0, height: 0, x: 34, scale: 0.97 }}
                transition={{
                  height: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: 0.18 },
                  x: { type: "spring", stiffness: 430, damping: 34, mass: 0.72 },
                  scale: { duration: 0.18 },
                  layout: { type: "spring", stiffness: 420, damping: 36, mass: 0.8 },
                }}
                className="pointer-events-auto w-full shrink-0 overflow-hidden"
              >
                <div className="flex w-full items-start gap-3 rounded-xl bg-stone-950 px-4 py-3.5 text-white shadow-[0_18px_55px_rgba(28,25,23,0.24)]">
                  <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${tone.iconClass}`}>
                    <Icon aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <p className="min-w-0 flex-1 pt-1 text-sm font-medium leading-5">{toast.message}</p>
                  <button
                    type="button"
                    onClick={() => dismiss(toast.id)}
                    aria-label="Dismiss notification"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-stone-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }

  return context;
}
