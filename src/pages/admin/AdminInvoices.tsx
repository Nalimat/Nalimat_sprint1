import { useState, type FormEvent } from "react";
import { CheckCircle2, Plus, Receipt, RotateCcw, Trash2 } from "lucide-react";
import { InvoiceList, Skeleton } from "../../components/domain";
import { Button } from "../../components/ui/Button";
import { Empty, ErrorNote, PageHeader } from "../../components/ui/Card";
import { Input, Select } from "../../components/ui/Field";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../components/ui/Toast";
import { inr, invoiceState, today } from "../../lib/format";
import { useClients, useInvoices, useProjects, useWrite } from "../../lib/queries";
import type { Profile, Project } from "../../lib/types";

function InvoiceModal({ clients, projects, onClose }: { clients: Profile[]; projects: Project[]; onClose: () => void }) {
  const toast = useToast();
  const { insert } = useWrite("invoices");
  const in15 = new Date(Date.now() + 15 * 864e5).toISOString().slice(0, 10);
  const [f, setF] = useState({ client_id: clients[0]?.id ?? "", project_id: "", title: "", amount: "", issued: today(), due: in15 });
  const [err, setErr] = useState<Record<string, string>>({});
  const cp = projects.filter((p) => p.client_id === f.client_id);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const n: Record<string, string> = {};
    if (!f.client_id) n.client_id = "Pick a client";
    if (!f.title.trim()) n.title = "Describe what this invoice is for";
    const amt = Math.round(Number(f.amount));
    if (!amt || amt < 0) n.amount = "Enter an amount in rupees";
    if (Object.keys(n).length) return setErr(n);
    try {
      const row = await insert.mutateAsync({ client_id: f.client_id, project_id: f.project_id || null, title: f.title.trim(), amount: amt, issued: f.issued, due: f.due || null }) as { number: string };
      toast("Invoice created", `${row.number} · ${inr(amt)}`);
      onClose();
    } catch (x) { toast("Couldn't create invoice", x instanceof Error ? x.message : String(x), "error"); }
  };

  return (
    <Modal title="New invoice" onClose={onClose} onSubmit={submit}
      footer={<><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={insert.isPending}>Create invoice</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Client" required value={f.client_id} error={err.client_id} onChange={(e) => setF({ ...f, client_id: e.target.value, project_id: "" })}>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.company || c.full_name || c.email}</option>)}
        </Select>
        <Select label="Project" value={f.project_id} onChange={(e) => setF({ ...f, project_id: e.target.value })}>
          <option value="">None</option>
          {cp.map((p) => <option key={p.id} value={p.id}>{p.code} · {p.title}</option>)}
        </Select>
        <Input className="sm:col-span-2" label="Description" required placeholder="e.g. Milestone 2: development" value={f.title} error={err.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <Input label="Amount (₹)" required type="number" inputMode="numeric" min={0} value={f.amount} error={err.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} />
        <div />
        <Input label="Issue date" type="date" value={f.issued} onChange={(e) => setF({ ...f, issued: e.target.value })} />
        <Input label="Due date" type="date" value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} />
      </div>
    </Modal>
  );
}

export default function AdminInvoices() {
  const toast = useToast();
  const { data = [], isLoading, error } = useInvoices();
  const { data: clients = [] } = useClients();
  const { data: projects = [] } = useProjects();
  const { update, remove } = useWrite("invoices");
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<"unpaid" | "paid" | "all">("unpaid");
  const rows = data.filter((i) => filter === "all" || (filter === "paid" ? i.status === "paid" : invoiceState(i) !== "paid"));
  const total = (xs: typeof data) => inr(xs.reduce((a, i) => a + Number(i.amount), 0));

  return (
    <>
      <PageHeader title="Invoices" desc="Raise invoices for clients and mark them paid when money arrives. Clients see them in their portal."
        actions={<Button onClick={() => setOpen(true)} disabled={!clients.length}><Plus className="size-4" />New invoice</Button>} />
      <ErrorNote error={error} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg border border-line bg-white p-0.5">
          {(["unpaid", "paid", "all"] as const).map((k) => (
            <button key={k} onClick={() => setFilter(k)} className={`h-8 rounded-md px-3 text-[13px] font-semibold capitalize ${filter === k ? "bg-brand text-white" : "text-ink-2 hover:bg-cream-200"}`}>{k}</button>
          ))}
        </div>
        <span className="text-sm text-ink-2">Total <b className="tabular-nums text-ink">{total(rows)}</b></span>
      </div>
      {isLoading ? <Skeleton className="h-64" /> : rows.length === 0
        ? <div className="rounded-xl bg-white shadow-card"><Empty icon={<Receipt className="size-5" />} title="No invoices here" /></div>
        : <InvoiceList rows={rows} projects={projects} clients={clients} actions={(i) => <>
            {i.status === "paid"
              ? <Button size="sm" variant="secondary" onClick={() => update.mutate({ id: i.id, status: "due" }, { onSuccess: () => toast("Marked unpaid", i.number) })}><RotateCcw className="size-3.5" />Unpaid</Button>
              : <Button size="sm" onClick={() => update.mutate({ id: i.id, status: "paid" }, { onSuccess: () => toast("Marked paid", `${i.number} · ${inr(i.amount)}`) })}><CheckCircle2 className="size-3.5" />Mark paid</Button>}
            <Button size="sm" variant="ghost" aria-label={`Delete ${i.number}`} className="text-coral-800 hover:bg-coral-50"
              onClick={() => window.confirm(`Delete invoice ${i.number}? This can't be undone.`) && remove.mutate(i.id, { onSuccess: () => toast("Invoice deleted", i.number) })}>
              <Trash2 className="size-3.5" />
            </Button>
          </>} />}
      {open && <InvoiceModal clients={clients} projects={projects} onClose={() => setOpen(false)} />}
    </>
  );
}
