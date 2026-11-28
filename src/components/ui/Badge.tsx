import { clsx } from "clsx";
import type { ReactNode } from "react";

export type Tone = "green" | "yellow" | "red" | "coral" | "blue" | "grey";
const tones: Record<Tone, string> = {
  green: "bg-teal-50 text-teal-700",
  yellow: "bg-mustard-50 text-mustard-800",
  red: "bg-[#C9372C] text-white",
  coral: "bg-coral-50 text-coral-800",
  blue: "bg-brand-100 text-brand",
  grey: "bg-cream-300 text-[#5C534A]",
};

export function Badge({ tone = "grey", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={clsx("inline-flex items-center whitespace-nowrap rounded px-1.5 text-[11px] font-bold uppercase leading-5 tracking-wide", tones[tone], className)}>
      {children}
    </span>
  );
}

export const INVOICE_BADGE = { paid: ["Paid", "green"], due: ["Due", "yellow"], overdue: ["Overdue", "red"] } as const;
export const TICKET_BADGE = { open: ["Open", "coral"], progress: ["In progress", "yellow"], resolved: ["Resolved", "green"] } as const;
