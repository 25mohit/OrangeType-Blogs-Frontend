import type { ReactNode } from "react";
import { Check, LockKeyhole } from "lucide-react";

type AuthRecoveryShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  formSide?: "left" | "right";
  children: ReactNode;
};

export function AuthRecoveryShell({ eyebrow, title, description, formSide = "right", children }: AuthRecoveryShellProps) {
  const formOnLeft = formSide === "left";

  return (
    <section className="bg-white py-10 sm:py-16 lg:py-20">
      <div className="page-shell">
        <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[1.25rem] bg-white shadow-[0_30px_90px_rgba(76,45,22,0.13)] lg:min-h-[620px] lg:grid-cols-[0.94fr_1.06fr]">
          <aside className={`relative isolate flex min-h-[300px] flex-col justify-between overflow-hidden bg-[linear-gradient(145deg,#ff6a00_0%,#f04a22_45%,#b9365b_100%)] p-7 text-white sm:p-10 lg:min-h-full lg:p-12 ${formOnLeft ? "auth-panel-shift-right lg:order-2" : "auth-panel-shift-left lg:order-1"}`}>
            <div aria-hidden="true" className="absolute -right-24 -top-20 -z-10 h-72 w-72 rounded-full bg-amber-300/45 blur-2xl" />
            <div aria-hidden="true" className="absolute -bottom-28 -left-20 -z-10 h-80 w-80 rounded-full bg-fuchsia-800/35 blur-3xl" />
            <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-25 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]" />

            <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/75">OrangeType · Account security</p>

            <div className="my-9 max-w-md lg:my-12">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.16] text-white">
                <LockKeyhole className="h-6 w-6" />
              </span>
              <p className="mt-8 text-xs font-bold uppercase tracking-[0.24em] text-orange-100">Protected recovery</p>
              <h2 className="mt-4 font-display text-[2.75rem] font-bold leading-[0.98] tracking-[-0.04em] text-white sm:text-5xl lg:text-[3.5rem]">
                A secure way back to your writing.
              </h2>
              <p className="mt-6 max-w-sm text-base leading-7 text-orange-50/90">
                We keep account recovery focused and private, so you can return to your stories with confidence.
              </p>
            </div>

            <span className="inline-flex items-center gap-2 text-sm font-medium text-white/90">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/[0.18]"><Check className="h-3 w-3" /></span>
              Secure, email-based verification
            </span>
          </aside>

          <div className={`flex items-center bg-white px-6 py-10 sm:px-12 lg:px-16 lg:py-14 ${formOnLeft ? "auth-panel-shift-left lg:order-1" : "auth-panel-shift-right lg:order-2"}`}>
            <div className="mx-auto w-full max-w-md">
              <div className="mb-8">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-orange-600">{eyebrow}</p>
                <h1 className="mt-3 font-display text-4xl font-bold tracking-[-0.035em] text-stone-950 sm:text-5xl">{title}</h1>
                <p className="mt-3 text-sm leading-6 text-stone-500">{description}</p>
              </div>
              {children}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
