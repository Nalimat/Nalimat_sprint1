import { useState } from "react";
import { FolderKanban, LifeBuoy, Mail, Plus, Receipt } from "lucide-react";
import { InvoiceList, ProjectCard, Skeleton, TicketList } from "../../components/domain";
import { Button } from "../../components/ui/Button";
import { Empty, ErrorNote, PageHeader, SectionTitle } from "../../components/ui/Card";
import { invoiceState } from "../../lib/format";
import { useInvoices, useProjects, useTickets } from "../../lib/queries";
import { RequestModal } from "./RequestModal";
import { clsx } from "clsx";

export function ClientProjects() {
  const { data = [], isLoading, error } = useProjects();
  return (
    <>
      <PageHeader title="My projects" desc="Track progress, milestones and delivery dates for everything we're building with you." />
      <ErrorNote error={error} />
      {isLoading ? <div className="grid gap-5 lg:grid-cols-2"><Skeleton className="h-80" /><Skeleton className="h-80" /></div>
        : data.length === 0 ? <div className="rounded-xl bg-white shadow-card"><Empty icon={<FolderKanban className="size-5" />} title="No projects yet">Once we start your project, you can follow every stage here.</Empty></div>
        : <div className="grid gap-5 lg:grid-cols-2">{data.map((p) => <ProjectCard key={p.id} p={p} />)}</div>}
    </>
  );
}

export function ClientInvoices() {
  const { data = [], isLoading, error } = useInvoices();
  const { data: projects = [] } = useProjects();
  const [tab, setTab] = useState<"all" | "unpaid" | "paid">("all");
  const unpaid = data.filter((i) => invoiceState(i) !== "paid"), paid = data.filter((i) => i.status === "paid");
  const rows = tab === "all" ? data : tab === "unpaid" ? unpaid : paid;
  return (
    <>
      <PageHeader title="Invoices" desc="Your invoices from NALIMAT. To pay, use the bank / UPI details on the invoice or contact us." />
      <ErrorNote error={error} />
      <div role="tablist" className="mb-4 flex gap-1 border-b border-line">
        {([["all", "All", data.length], ["unpaid", "To pay", unpaid.length], ["paid", "Paid", paid.length]] as const).map(([k, l, c]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={clsx("-mb-px flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-semibold transition",
              tab === k ? "border-brand text-brand" : "border-transparent text-ink-2 hover:text-ink")}>
            {l}<span className={clsx("rounded-full px-1.5 text-xs leading-4", tab === k ? "bg-brand text-white" : "bg-black/5")}>{c}</span>
          </button>
        ))}
      </div>
      {isLoading ? <Skeleton className="h-60" />
        : rows.length === 0 ? <div className="rounded-xl bg-white shadow-card"><Empty icon={<Receipt className="size-5" />} title="No invoices here" /></div>
        : <InvoiceList rows={rows} projects={projects} actions={(i) => invoiceState(i) !== "paid" && (
            <a href={`mailto:info@nalimat.com?subject=${encodeURIComponent("Payment for " + i.number)}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[13px] font-semibold hover:bg-cream-200"><Mail className="size-3.5" />Ask about payment</a>
          )} />}
    </>
  );
}

export function ClientSupport() {
  const { data = [], isLoading, error } = useTickets();
  const { data: projects = [] } = useProjects();
  const [open, setOpen] = useState(false);
  return (
    <>
      <PageHeader title="Support" desc="Raise a request for changes, issues or questions. We'll reply within one working day."
        actions={<Button onClick={() => setOpen(true)}><Plus className="size-4" />New request</Button>} />
      <ErrorNote error={error} />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section>
          <SectionTitle>Your requests</SectionTitle>
          {isLoading ? <Skeleton className="h-48" /> : data.length === 0
            ? <div className="rounded-xl bg-white shadow-card"><Empty icon={<LifeBuoy className="size-5" />} title="No requests yet" action={<Button size="sm" onClick={() => setOpen(true)}><Plus className="size-4" />New request</Button>}>Raise a request and our team will get back to you.</Empty></div>
            : <TicketList rows={data} projects={projects} />}
        </section>
        <section>
          <SectionTitle>Contact us</SectionTitle>
          <div className="divide-y divide-line rounded-xl bg-white px-5 shadow-card">
            {[["Email", "info@nalimat.com"], ["Hours", "Mon to Sat, 9:30 am to 6:30 pm"], ["Response time", "Within one working day"]].map(([k, v]) => (
              <div key={k} className="py-3.5"><p className="text-[13px] font-semibold text-ink-3">{k}</p><p className="text-sm text-ink">{v}</p></div>
            ))}
          </div>
        </section>
      </div>
      {open && <RequestModal onClose={() => setOpen(false)} />}
    </>
  );
}
