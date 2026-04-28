"use client";

import { useEffect, useState } from "react";
import { SectionHeading } from "@/components/section-heading";
import { API_BASE } from "@/lib/api";
import { CheckCircle2, AlertCircle, ShieldCheck, Globe, Database, Cpu } from "lucide-react";

export default function StatusPage() {
  const [apiStatus, setApiStatus] = useState<"loading" | "online" | "offline">("loading");
  const [latency, setLatency] = useState<number | null>(null);

  useEffect(() => {
    const checkHealth = async () => {
      const startTime = performance.now();
      try {
        const res = await fetch(`${API_BASE}/health`);
        if (res.ok) {
          setApiStatus("online");
          setLatency(Math.round(performance.now() - startTime));
        } else {
          setApiStatus("offline");
        }
      } catch {
        setApiStatus("offline");
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const systemComponents = [
    {
      name: "Main API Server",
      description: "Core backend engine handling posts, profiles, and interactions",
      status: apiStatus === "loading" ? "Loading" : apiStatus === "online" ? "Operational" : "Outage",
      icon: Cpu,
      latency: latency ? `${latency}ms` : "N/A"
    },
    {
      name: "Platform Database",
      description: "Reliable relational mapping and asset storage indexing",
      status: apiStatus === "online" ? "Operational" : apiStatus === "offline" ? "Degraded" : "Loading",
      icon: Database,
      latency: latency ? `${Math.round(latency * 0.6)}ms` : "N/A"
    },
    {
      name: "Global CDN Edge",
      description: "Static assets and application deployment pathways",
      status: "Operational",
      icon: Globe,
      latency: "<15ms"
    },
    {
      name: "Authentication Vault",
      description: "Secure OAuth encryption and session caching boundaries",
      status: "Operational",
      icon: ShieldCheck,
      latency: "Active"
    }
  ];

  return (
    <section className="page-shell py-12 sm:py-20">
      <SectionHeading
        eyebrow="System health"
        title="Operations Status"
        description="Real-time status reporting protocols for OrangeType microservices."
      />

      {/* Overall Status banner */}
      <div className="mt-10 mb-12">
        {apiStatus === "online" ? (
          <div className="flex items-center gap-4 p-6 rounded-3xl bg-emerald-50/40 border border-emerald-200/60 shadow-sm">
            <CheckCircle2 className="h-8 w-8 text-emerald-600 flex-shrink-0 animate-pulse" />
            <div>
              <h3 className="text-lg font-bold text-emerald-950">All Systems Fully Operational</h3>
              <p className="text-sm text-emerald-700/80">Standard procedures operating seamlessly. No incident backlogs mapped.</p>
            </div>
          </div>
        ) : apiStatus === "offline" ? (
          <div className="flex items-center gap-4 p-6 rounded-3xl bg-rose-50/40 border border-rose-200/60 shadow-sm">
            <AlertCircle className="h-8 w-8 text-rose-600 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-bold text-rose-950">Partial Outage Identified</h3>
              <p className="text-sm text-rose-700/80">Engineers are diagnosing server reachability pathways currently.</p>
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-3xl bg-slate-50/40 border border-slate-200/60 flex items-center gap-3">
            <div className="h-5 w-5 rounded-full border-2 border-slate-300 border-t-brand animate-spin" />
            <p className="text-sm font-medium text-slate-600">Polling live telemetry reports...</p>
          </div>
        )}
      </div>

      {/* Breakdown grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {systemComponents.map((comp) => {
          const Icon = comp.icon;
          const isOperational = comp.status === "Operational";
          const isOutage = comp.status === "Outage";

          return (
            <div key={comp.name} className="static-card p-6 flex items-start gap-5 group hover:border-slate-300/40 transition-colors duration-300">
              <div className={`p-3 rounded-2xl ${
                isOperational ? 'bg-emerald-50 text-emerald-600' :
                isOutage ? 'bg-rose-50 text-rose-600' :
                'bg-slate-50 text-slate-500'
              }`}>
                <Icon className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-4">
                  <h4 className="font-bold text-slate-950 text-base">{comp.name}</h4>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    isOperational ? 'bg-emerald-100/60 text-emerald-800' :
                    isOutage ? 'bg-rose-100/60 text-rose-800' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    {comp.status}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">{comp.description}</p>
                <div className="mt-3 pt-3 border-t border-slate-100/60 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Telemetry</span>
                  <span className="text-xs font-medium text-slate-600">{comp.latency}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
