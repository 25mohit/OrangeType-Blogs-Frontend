"use client";

import { useState } from "react";
import { triggerCronJob } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast-provider";

export function CronTriggerButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const toast = useToast();

  const handleTrigger = async () => {
    if (loading) return;
    setLoading(true);
    toast.info("Generating today's AI articles across configured topics…");

    try {
      const response = await triggerCronJob();
      if (response.run) {
        toast.success(`Published ${response.run.totals.generated}; skipped ${response.run.totals.skipped}.`);
        router.refresh();
      } else {
        toast.success(response.message || "All current news is already processed.");
      }
    } catch (error: unknown) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Failed to trigger the automated news service.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 left-6 z-50">
      <button
        onClick={handleTrigger}
        disabled={loading}
        className={`group relative flex items-center gap-3 overflow-hidden rounded-full border border-slate-900 bg-slate-950 px-6 py-3.5 font-sans text-xs font-black uppercase tracking-widest text-white shadow-2xl transition-all hover:bg-slate-900 active:scale-95 disabled:pointer-events-none disabled:opacity-80`}
      >
        <span
          className={`flex h-4 w-4 items-center justify-center transition-transform duration-1000 ${
            loading ? "animate-spin animate-infinite" : "group-hover:rotate-45"
          }`}
        >
          ⚡
        </span>
        <span className="font-display">{loading ? "Generating Articles..." : "Test AI News Cron"}</span>
        <div className="absolute inset-0 -z-10 translate-y-12 bg-gradient-to-t from-orange-500 to-rose-500 opacity-20 transition-transform duration-300 group-hover:translate-y-0" />
      </button>
    </div>
  );
}
