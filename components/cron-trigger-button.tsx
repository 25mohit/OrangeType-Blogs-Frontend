"use client";

import { useState } from "react";
import { triggerCronJob } from "@/lib/api";
import { useRouter } from "next/navigation";

export function CronTriggerButton() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error" | "info" | null; message: string }>({
    type: null,
    message: "",
  });
  const router = useRouter();

  const handleTrigger = async () => {
    if (loading) return;
    setLoading(true);
    setStatus({ type: "info", message: "Fetching latest tech news and generating blog post via Gemini..." });

    try {
      const response = await triggerCronJob();
      if (response.blog) {
        setStatus({
          type: "success",
          message: `Published: "${response.blog.title}".`,
        });
        router.refresh();
      } else {
        setStatus({
          type: "success",
          message: response.message || "All current news already processed.",
        });
      }
    } catch (error: any) {
      console.error(error);
      setStatus({
        type: "error",
        message: error.message || "Failed to trigger automated news service.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 left-6 z-50 flex flex-col items-start gap-3">
      {status.type && (
        <div
          className={`flex max-w-sm flex-col gap-2 rounded-2xl border p-4 shadow-2xl backdrop-blur-md transition-all duration-300 ${
            status.type === "success"
              ? "border-emerald-100 bg-emerald-50/90 text-emerald-950"
              : status.type === "error"
              ? "border-rose-100 bg-rose-50/90 text-rose-950"
              : "border-orange-100 bg-orange-50/90 text-orange-950"
          }`}
        >
          <div className="flex items-start gap-2.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold bg-white/80">
              {status.type === "success" ? "✓" : status.type === "error" ? "✗" : "ℹ"}
            </span>
            <div className="flex flex-col gap-1 text-xs">
              <span className="font-bold uppercase tracking-wider">
                {status.type === "success" ? "Published" : status.type === "error" ? "Failed" : "Processing"}
              </span>
              <p className="leading-relaxed opacity-90">{status.message}</p>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-black/5 pt-2 mt-1">
            {status.type === "success" && (
              <button
                onClick={() => {
                  router.refresh();
                  window.location.reload();
                }}
                className="text-[10px] font-extrabold uppercase tracking-wider text-slate-800 hover:text-black transition-colors"
              >
                Refresh feed
              </button>
            )}
            <button
              onClick={() => setStatus({ type: null, message: "" })}
              className="text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 transition-colors ml-auto"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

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
        <span className="font-display">{loading ? "Generating Blog..." : "Test AI News Cron"}</span>
        <div className="absolute inset-0 -z-10 translate-y-12 bg-gradient-to-t from-orange-500 to-rose-500 opacity-20 transition-transform duration-300 group-hover:translate-y-0" />
      </button>
    </div>
  );
}
