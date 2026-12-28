"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { CustomSelect } from "@/components/custom-select";
import { CustomTextarea } from "@/components/custom-textarea";

const reportReasons = [
  { value: "spam", label: "Spam or misleading" },
  { value: "harassment", label: "Harassment or hateful content" },
  { value: "misinformation", label: "Misinformation" },
  { value: "copyright", label: "Copyright infringement" },
  { value: "other", label: "Something else" }
] as const;

type ReportBlogDialogProps = {
  open: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (reason: string, details: string) => void | Promise<void>;
};

export function ReportBlogDialog({ open, isSubmitting, onClose, onSubmit }: ReportBlogDialogProps) {
  const [mounted, setMounted] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    setReason("");
    setDetails("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSubmitting, onClose, open]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-stone-950/45 p-5 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSubmitting) onClose();
          }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-[0_28px_90px_rgba(28,25,23,0.28)] sm:p-7"
          >
            <button type="button" onClick={onClose} disabled={isSubmitting} aria-label="Close report dialog" className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center text-stone-400 hover:text-stone-950 disabled:opacity-50">
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
            <h2 id={titleId} className="pr-10 font-display text-2xl font-bold text-stone-950">Report this blog</h2>
            <p id={descriptionId} className="mt-2 text-sm leading-6 text-stone-500">Tell us what is wrong. Your report is private and will be reviewed.</p>

            <form
              className="mt-6"
              onSubmit={(event) => {
                event.preventDefault();
                if (reason) void onSubmit(reason, details.trim());
              }}
            >
              <div className="text-sm font-semibold text-stone-800">
                Reason
                <CustomSelect value={reason} options={reportReasons} placeholder="Select a reason" ariaLabel="Report reason" disabled={isSubmitting} onChange={setReason} />
              </div>
              <CustomTextarea
                value={details}
                label="Additional details"
                placeholder="Add context that will help us review this report."
                maxLength={1000}
                disabled={isSubmitting}
                optional
                onChange={setDetails}
              />
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={onClose} disabled={isSubmitting} className="min-h-11 rounded-full bg-stone-100 px-5 text-sm font-bold text-stone-700 hover:bg-stone-200 disabled:opacity-50">Cancel</button>
                <button type="submit" disabled={!reason || isSubmitting} className="min-h-11 rounded-full bg-rose-600 px-5 text-sm font-bold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50">{isSubmitting ? "Submitting…" : "Submit report"}</button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
