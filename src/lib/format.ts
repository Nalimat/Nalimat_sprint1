import type { Invoice } from "./types";

export const inr = (n: number) => "₹" + Number(n || 0).toLocaleString("en-IN");

export const fmtDate = (d?: string | null) =>
  d ? new Date(d.length <= 10 ? d + "T00:00:00" : d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

export const today = () => new Date().toISOString().slice(0, 10);

export function timeAgo(iso: string) {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h > 1 ? "s" : ""} ago`;
  const d = Math.round(h / 24);
  if (d < 7) return d === 1 ? "yesterday" : `${d} days ago`;
  return fmtDate(iso);
}

export const daysUntil = (d?: string | null) =>
  d ? Math.round((new Date(d + "T00:00:00").getTime() - new Date(today() + "T00:00:00").getTime()) / 864e5) : null;

export type InvoiceState = "paid" | "due" | "overdue";
export const invoiceState = (i: Invoice): InvoiceState =>
  i.status === "paid" ? "paid" : i.due && i.due < today() ? "overdue" : "due";

export const initials = (name: string) =>
  (name || "?").split(/\s+/).map((x) => x[0]).filter((c) => c && /[A-Za-z0-9]/.test(c)).slice(0, 2).join("").toUpperCase() || "?";

export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};
