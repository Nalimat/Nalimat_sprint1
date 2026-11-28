import { Link } from "react-router-dom";
import { FolderKanban, LifeBuoy, Users, Wallet } from "lucide-react";
import { Skeleton, TicketList } from "../../components/domain";
import { Card, CardHeader, Empty, ErrorNote, PageHeader, SectionTitle } from "../../components/ui/Card";
import { Stat } from "../../components/ui/Misc";
import { inr, invoiceState } from "../../lib/format";
import { useClients, useInvoices, useProjects, useTickets } from "../../lib/queries";
import { STAGES } from "../../lib/types";

export default function AdminOverview() {
  const clients = useClients(), projects = useProjects(), invoices = useInvoices(), tickets = useTickets();
  const loading = clients.isLoading || projects.isLoading || invoices.isLoading || tickets.isLoading;
  const C = clients.data ?? [], P = projects.data ?? [], I = invoices.data ?? [], T = tickets.data ?? [];
  const unpaid = I.filter((i) => invoiceState(i) !== "paid");
  const overdue = I.filter((i) => invoiceState(i) === "overdue");
  const stageCounts = STAGES.map((_, s) => P.filter((p) => p.stage === s).length);
  const max = Math.max(1, ...stageCounts);
  const openT = T.filter((t) => t.status !== "resolved");

  return (
    <>
      <PageHeader title="Overview" desc="Live view of clients, projects, billing and support across NALIMAT." />
      <ErrorNote error={clients.error || projects.error || invoices.error || tickets.error} />
      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {loading ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[118px]" />) : <>
          <Stat label="Clients" value={C.length} note="Registered client accounts" icon={<Users className="size-[18px]" />} />
          <Stat label="Active projects" value={P.filter((p) => p.stage < 4).length} note={`${P.length} in total`} icon={<FolderKanban className="size-[18px]" />} tone="coral" />
          <Stat label="Outstanding" value={inr(unpaid.reduce((a, i) => a + Number(i.amount), 0))} note={overdue.length ? <b className="text-[#C9372C]">{overdue.length} overdue</b> : `${unpaid.length} unpaid`} icon={<Wallet className="size-[18px]" />} tone="teal" />
          <Stat label="Open requests" value={openT.length} note={`${T.filter((t) => t.status === "open").length} awaiting reply`} icon={<LifeBuoy className="size-[18px]" />} tone="mustard" />
        </>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardHeader title="Pipeline" sub="Projects by stage" action={<Link to="/admin/projects" className="text-[13px] font-semibold text-brand hover:underline">View all</Link>} />
          <div className="grid gap-3 p-5">
            {STAGES.map((s, i) => (
              <div key={s} className="grid grid-cols-[88px_1fr_28px] items-center gap-3 text-sm">
                <span className="text-ink-2">{s}</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-cream-300"><div className={`h-full rounded-full ${i === 4 ? "bg-teal" : "bg-brand"}`} style={{ width: `${(stageCounts[i] / max) * 100}%` }} /></div>
                <span className="text-right font-semibold tabular-nums">{stageCounts[i]}</span>
              </div>
            ))}
          </div>
        </Card>
        <section>
          <SectionTitle action={<Link to="/admin/requests" className="text-[13px] font-semibold text-brand hover:underline">All requests</Link>}>Latest open requests</SectionTitle>
          {loading ? <Skeleton className="h-48" /> : openT.length === 0
            ? <div className="rounded-xl bg-white shadow-card"><Empty icon={<LifeBuoy className="size-5" />} title="All clear">No open support requests.</Empty></div>
            : <TicketList rows={openT.slice(0, 5)} projects={P} clients={C} />}
        </section>
      </div>
    </>
  );
}
