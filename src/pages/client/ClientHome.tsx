import { Link } from "react-router-dom";
import { CheckCircle2, FolderKanban, LifeBuoy, Receipt, Wallet } from "lucide-react";
import { useAuth } from "../../auth/AuthProvider";
import { InvoiceList, ProjectCard, Skeleton } from "../../components/domain";
import { Empty, ErrorNote, SectionTitle } from "../../components/ui/Card";
import { Avatar, Stat } from "../../components/ui/Misc";
import { greeting, inr, invoiceState, timeAgo } from "../../lib/format";
import { useInvoices, useProjects, useTickets, useUpdates } from "../../lib/queries";

export default function ClientHome() {
  const { profile } = useAuth();
  const projects = useProjects(), invoices = useInvoices(), tickets = useTickets(), updates = useUpdates();
  const loading = projects.isLoading || invoices.isLoading || tickets.isLoading;
  const P = projects.data ?? [], I = invoices.data ?? [], T = tickets.data ?? [], U = updates.data ?? [];

  const active = P.filter((p) => p.stage < 4);
  const unpaid = I.filter((i) => invoiceState(i) !== "paid");
  const outstanding = unpaid.reduce((a, i) => a + Number(i.amount), 0);
  const overdue = I.filter((i) => invoiceState(i) === "overdue").length;
  const paid = I.filter((i) => i.status === "paid");
  const first = (profile?.full_name || "there").split(" ")[0];

  return (
    <>
      <section className="relative mb-6 overflow-hidden rounded-2xl bg-brand px-6 py-7 text-white sm:px-8 sm:py-8">
        <span aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-mustard/10" />
        <span aria-hidden className="pointer-events-none absolute -bottom-20 right-24 size-40 rounded-full border-[18px] border-teal/20" />
        <p className="relative text-[13px] font-semibold text-mustard">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1 className="relative mt-1 text-2xl font-bold tracking-tight sm:text-[28px]">{greeting()}, {first}</h1>
        <p className="relative mt-2 max-w-xl text-[15px] text-white/80">
          {loading ? "Loading your workspace…" : active.length || unpaid.length
            ? <>You have <b className="text-white">{active.length} active {active.length === 1 ? "project" : "projects"}</b>{unpaid.length > 0 && <> and <b className="text-white">{unpaid.length} {unpaid.length === 1 ? "invoice" : "invoices"} to pay</b> ({inr(outstanding)})</>}.</>
            : "Welcome to NALIMAT. Your projects and invoices will appear here once our team sets them up."}
        </p>
        <div className="relative mt-5 flex flex-wrap gap-2">
          <Link to="/portal/projects" className="inline-flex h-10 items-center gap-2 rounded-lg bg-mustard px-4 text-sm font-semibold text-[#1F2A2E] hover:bg-[#F0D08A]"><FolderKanban className="size-4" />My projects</Link>
          {unpaid.length > 0 && <Link to="/portal/invoices" className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/30 px-4 text-sm font-semibold hover:bg-white/10"><Receipt className="size-4" />View invoices</Link>}
        </div>
      </section>

      <ErrorNote error={projects.error || invoices.error || tickets.error} />

      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {loading ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[118px]" />) : <>
          <Stat label="Active projects" value={active.length} note={`${P.length} in total`} icon={<FolderKanban className="size-[18px]" />} tone="coral" />
          <Stat label="Outstanding" value={inr(outstanding)} note={overdue ? <b className="text-[#C9372C]">{overdue} overdue</b> : "All caught up"} icon={<Wallet className="size-[18px]" />} />
          <Stat label="Paid to date" value={inr(paid.reduce((a, i) => a + Number(i.amount), 0))} note={`${paid.length} invoices`} icon={<CheckCircle2 className="size-[18px]" />} tone="teal" />
          <Stat label="Open requests" value={T.filter((t) => t.status !== "resolved").length} note={`${T.length} raised`} icon={<LifeBuoy className="size-[18px]" />} tone="mustard" />
        </>}
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <SectionTitle action={<Link to="/portal/projects" className="text-[13px] font-semibold text-brand hover:underline">All projects</Link>}>Current project</SectionTitle>
          {loading ? <Skeleton className="h-72" /> : active[0] ? <ProjectCard p={active[0]} /> :
            <div className="rounded-xl bg-white shadow-card"><Empty icon={<FolderKanban className="size-5" />} title="No active projects">When we start working with you, progress shows up here.</Empty></div>}
        </section>
        <section>
          <SectionTitle>Recent updates</SectionTitle>
          <div className="rounded-xl bg-white shadow-card">
            {U.length === 0 ? <Empty title="No updates yet">Our team posts progress notes here.</Empty> : (
              <ul className="divide-y divide-line">
                {U.slice(0, 6).map((u) => (
                  <li key={u.id} className="flex gap-3 p-4">
                    <Avatar name={u.author} size="sm" />
                    <div className="min-w-0"><p className="text-sm text-ink"><b className="font-semibold">{u.author}</b> {u.message}</p><time className="text-xs text-ink-3">{timeAgo(u.created_at)}</time></div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {unpaid.length > 0 && (
        <section>
          <SectionTitle action={<Link to="/portal/invoices" className="text-[13px] font-semibold text-brand hover:underline">All invoices</Link>}>Invoices to pay</SectionTitle>
          <InvoiceList rows={unpaid} projects={P} />
        </section>
      )}
    </>
  );
}
