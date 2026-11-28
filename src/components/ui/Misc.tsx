import { clsx } from "clsx";
import type { ReactNode } from "react";
import { initials } from "../../lib/format";
import { STAGES } from "../../lib/types";

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden className="shrink-0">
      <rect width="40" height="40" rx="10" fill="#264653" />
      <path d="M12.5 11.5 L27.5 28.5" fill="none" stroke="#E9C46A" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M12.5 28.5 V11.5 M27.5 28.5 V11.5" fill="none" stroke="#FBF7F0" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="32" cy="32" r="2.4" fill="#E76F51" />
    </svg>
  );
}

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={size} />
      <b className="text-[15px] font-extrabold tracking-[.14em] text-brand">NALIMAT</b>
    </span>
  );
}

const AV = ["bg-brand text-white", "bg-coral text-white", "bg-teal text-white", "bg-mustard text-[#3A2E00]"];
export function Avatar({ name, size = "md", square }: { name: string; size?: "sm" | "md" | "lg" | "xl"; square?: boolean }) {
  const i = [...(name || "?")].reduce((a, c) => a + c.charCodeAt(0), 0) % 4;
  const s = { sm: "size-7 text-[11px]", md: "size-9 text-xs", lg: "size-11 text-sm", xl: "size-16 text-xl" }[size];
  return <span className={clsx("grid shrink-0 place-items-center font-bold", square ? "rounded-lg" : "rounded-full", s, AV[i])} title={name}>{initials(name)}</span>;
}

export function Stat({ label, value, note, icon, tone = "brand" }: { label: string; value: ReactNode; note?: ReactNode; icon: ReactNode; tone?: "brand" | "coral" | "teal" | "mustard" }) {
  const t = { brand: "bg-brand-50 text-brand", coral: "bg-coral-50 text-coral-800", teal: "bg-teal-50 text-teal-700", mustard: "bg-mustard-50 text-mustard-800" }[tone];
  return (
    <div className="rounded-xl bg-white p-4 shadow-card animate-in sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[12.5px] font-semibold text-ink-3">{label}</span>
        <span className={clsx("grid size-9 place-items-center rounded-lg", t)}>{icon}</span>
      </div>
      <div className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-ink sm:text-[28px]">{value}</div>
      {note && <div className="mt-1 text-[12.5px] text-ink-3">{note}</div>}
    </div>
  );
}

export function StageBar({ stage }: { stage: number }) {
  return (
    <div className="grid grid-cols-5 gap-1" aria-label={`Stage: ${STAGES[stage]}`}>
      {STAGES.map((s, i) => {
        const done = i < stage || stage === 4, cur = i === stage && stage < 4;
        return (
          <div key={s} className="min-w-0">
            <div className={clsx("h-1.5 rounded-full", done ? "bg-teal" : cur ? "bg-mustard" : "bg-cream-300")} />
            <span className={clsx("mt-1.5 block truncate text-[11px] font-semibold", cur ? "text-ink" : "text-ink-3")}>{s}</span>
          </div>
        );
      })}
    </div>
  );
}

export function Progress({ value }: { value: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-cream-300">
      <div className="h-full rounded-full bg-teal transition-[width] duration-700" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}
