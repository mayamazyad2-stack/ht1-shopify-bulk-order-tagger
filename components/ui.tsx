import React from "react";

export function Icon({ name }: { name: "tag" | "store" | "shield" | "check" | "x" | "info" }) {
  const common = "w-5 h-5";
  switch (name) {
    case "tag":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none">
          <path d="M3 12V3h9l9 9-9 9-9-9Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
          <path d="M7.25 7.25h.01" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
        </svg>
      );
    case "store":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none">
          <path d="M3 9h18l-1 12H4L3 9Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
          <path d="M7 9V5h10v4" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
        </svg>
      );
    case "shield":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none">
          <path d="M12 2 20 6v7c0 5-3.5 9-8 9s-8-4-8-9V6l8-4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
          <path d="M9 12l2 2 4-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    case "check":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none">
          <path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    case "x":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none">
          <path d="M18 6 6 18M6 6l12 12" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case "info":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none">
          <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z" stroke="currentColor" strokeWidth="1.7"/>
          <path d="M12 10v6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
          <path d="M12 7h.01" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
        </svg>
      );
  }
}

export function Badge({ variant, children }: { variant: "success" | "error" | "info"; children: React.ReactNode }) {
  const cls =
    variant === "success"
      ? "badge border-emerald-200 bg-emerald-50 text-emerald-700"
      : variant === "error"
      ? "badge border-rose-200 bg-rose-50 text-rose-700"
      : "badge border-blue-200 bg-blue-50 text-blue-700";
  return <span className={cls}>{children}</span>;
}

export function SectionTitle({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-zinc-700">{icon}</div>
      <div>
        <div className="text-base font-semibold">{title}</div>
        {subtitle ? <div className="text-sm text-zinc-600">{subtitle}</div> : null}
      </div>
    </div>
  );
}
