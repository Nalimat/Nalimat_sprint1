import type { ReactNode } from "react";
import { clsx } from "clsx";
import { Check, Receipt } from "lucide-react";
import type { Invoice, Profile, Project, Ticket } from "../lib/types";
import { STAGES } from "../lib/types";
import { daysUntil, fmtDate, inr, invoiceState, timeAgo } from "../lib/format";
import { Badge, INVOICE_BADGE, TICKET_BADGE } from "./ui/Badge";
import { Progress, StageBar } from "./ui/Misc";

export function ProjectCard({ p, showMilestones = true, client, actions }: { p: Project; showMilestones?: boolean; client?: string; actions?: ReactNode }) {
  const left = daysUntil(p.due_date);
  const delivered = p.stage === 4;
  return (
    <article className="flex flex-col gap-4 rounded-xl bg-white p-5 shadow-card transition-shadow hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold leading-snug text-ink">{p.title}</h3>
          <p className="mt-0.5 text-[12.5px] text-ink-3">
            <span className="font-mono">{p.code}</span> · {p.service}{client && <> · {client}</>}
          </p>
        </div>
        {delivered ? <Badge tone="green">Delivered</Badge> : <Badge tone="yellow">{STAGES[p.stage]}</Badge>}
      </div>
      <StageBar stage={p.stage} />
      <div>
        <div className="mb-1.5 flex justify-between text-[13px]"><span className="text-ink-2">Progress</span><b className="tabular-nums text-ink">{p.progress}%</b></div>
        <Progress value={p.progress} />
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-ink-2">
        <span>{delivered ? "Delivered" : "Due"} <b className="font-semibold text-ink">{fmtDate(p.due_date)}</b>
          {!delivered && left !== null && <span className={clsx(left < 0 && "font-semibold text-[#C9372C]")}> · {left < 0 ? `${-left} days late` : `${left} days left`}</span>}
        </span>
        {p.manager && <span>Manager <b className="font-semibold text-ink">{p.manager}</b></span>}
      </div>
      {showMilestones && !!p.milestones?.length && (
        <ul className="flex flex-col gap-2 border-t border-line pt-4">
          {p.milestones.map((m) => (
            <li key={m.id} className="flex items-center gap-2.5 text-[13.5px]">
              <span className={clsx("grid size-[18px] shrink-0 place-items-center rounded-full border-2",
                m.status === "done" ? "border-teal bg-teal text-white" : m.status === "current" ? "border-mustard bg-mustard-50" : "border-[#E6DDD0]")}>
                {m.status === "done" && <Check className="size-3" strokeWidth={3.5} />}
              </span>
              <span className={clsx("min-w-0 flex-1 truncate", m.status === "done" ? "text-ink-2" : "text-ink")}>{m.title}</span>
              <time className="shrink-0 text-xs text-ink-3">{fmtDate(m.due_date)}</time>
            </li>
          ))}
        </ul>
      )}
      {actions && <div className="flex flex-wrap gap-2 border-t border-line pt-4">{actions}</div>}
    </article>
  );
}

export function InvoiceList({ rows, projects, clients, actions }: {
  rows: Invoice[]; projects?: Project[]; clients?: Profile[]; actions?: (i: Invoice) => ReactNode;
}) {
  const projectCode = (id: string | null) => projects?.find((p) => p.id === id)?.code;
  const clientName = (id: string) => { const c = clients?.find((x) => x.id === id); return c ? c.company || c.full_name || c.email : undefined; };
  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-card">
      {/* Desktop table */}
      <table className="hidden w-full text-sm md:table">
        <thead className="bg-cream-200 text-left text-xs font-semibold text-ink-2">
          <tr><th className="px-4 py-2.5">Invoice</th><th className="px-4 py-2.5">Issued</th><th className="px-4 py-2.5">Due</th><th className="px-4 py-2.5 text-right">Amount</th><th className="px-4 py-2.5">Status</th>{actions && <th className="px-4 py-2.5" />}</tr>
        </thead>
        <tbody>
          {rows.map((i) => {
            const st = invoiceState(i); const [label, tone] = INVOICE_BADGE[st];
            return (
              <tr key={i.id} className="border-t border-line hover:bg-cream/70">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand"><Receipt className="size-4" /></span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{i.title}</p>
                      <p className="text-xs text-ink-3"><span className="font-mono">{i.number}</span>{projectCode(i.project_id) && <> · {projectCode(i.project_id)}</>}{clientName(i.client_id) && <> · {clientName(i.client_id)}</>}</p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-ink-2">{fmtDate(i.issued)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-ink-2">{fmtDate(i.due)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-ink">{inr(i.amount)}</td>
                <td className="px-4 py-3"><Badge tone={tone}>{label}</Badge></td>
                {actions && <td className="px-4 py-3"><div className="flex justify-end gap-1.5">{actions(i)}</div></td>}
              </tr>
            );
          })}
        </tbody>
      </table>
      {/* Mobile cards */}
      <ul className="divide-y divide-line md:hidden">
        {rows.map((i) => {
          const st = invoiceState(i); const [label, tone] = INVOICE_BADGE[st];
          return (
            <li key={i.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold leading-snug text-ink">{i.title}</p>
                  <p className="mt-0.5 text-xs text-ink-3"><span className="font-mono">{i.number}</span>{clientName(i.client_id) && <> · {clientName(i.client_id)}</>}</p>
                </div>
                <Badge tone={tone}>{label}</Badge>
              </div>
              <div className="mt-3 flex items-end justify-between gap-3">
                <div className="text-xs text-ink-3">Due {fmtDate(i.due)}</div>
                <div className="text-lg font-bold tabular-nums text-ink">{inr(i.amount)}</div>
              </div>
              {actions && <div className="mt-3 flex flex-wrap gap-2">{actions(i)}</div>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function TicketList({ rows, projects, clients, actions }: {
  rows: Ticket[]; projects?: Project[]; clients?: Profile[]; actions?: (t: Ticket) => ReactNode;
}) {
  const projectCode = (id: string | null) => projects?.find((p) => p.id === id)?.code;
  const clientName = (id: string) => { const c = clients?.find((x) => x.id === id); return c ? c.company || c.full_name || c.email : undefined; };
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl bg-white shadow-card">
      {rows.map((t) => {
        const [label, tone] = TICKET_BADGE[t.status];
        return (
          <li key={t.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-ink">{t.subject}</p>
                <Badge tone={tone}>{label}</Badge>
                {t.priority === "High" && <Badge tone="coral">High</Badge>}
              </div>
              <p className="mt-0.5 text-xs text-ink-3">
                <span className="font-mono">{t.code}</span>{projectCode(t.project_id) && <> · {projectCode(t.project_id)}</>}{clientName(t.client_id) && <> · {clientName(t.client_id)}</>} · {timeAgo(t.created_at)}
              </p>
              {t.details && <p className="mt-2 whitespace-pre-line text-sm text-ink-2">{t.details}</p>}
            </div>
            {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions(t)}</div>}
          </li>
        );
      })}
    </ul>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx("animate-pulse rounded-xl bg-cream-300/70", className)} />;
}
