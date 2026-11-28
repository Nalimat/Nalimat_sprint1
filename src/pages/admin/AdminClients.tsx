import { useMemo, useState, type FormEvent } from "react";
import { Copy, MessageSquarePlus, Search, Users } from "lucide-react";
import { Skeleton } from "../../components/domain";
import { Button } from "../../components/ui/Button";
import { Empty, ErrorNote, PageHeader } from "../../components/ui/Card";
import { Select, Textarea } from "../../components/ui/Field";
import { Avatar } from "../../components/ui/Misc";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../components/ui/Toast";
import { useAuth } from "../../auth/AuthProvider";
import { fmtDate, inr, invoiceState } from "../../lib/format";
import { useClients, useInvoices, useProjects, useWrite } from "../../lib/queries";
import type { Profile } from "../../lib/types";

function PostUpdate({ client, onClose }: { client: Profile; onClose: () => void }) {
  const toast = useToast();
  const { profile } = useAuth();
  const { data: projects = [] } = useProjects();
  const { insert } = useWrite("updates");
  const mine = projects.filter((p) => p.client_id === client.id);
  const [msg, setMsg] = useState("");
  const [pid, setPid] = useState(mine[0]?.id ?? "");
  const [err, setErr] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!msg.trim()) return setErr("Write a short update");
    try {
      await insert.mutateAsync({ client_id: client.id, project_id: pid || null, message: msg.trim(), author: profile?.full_name || "NALIMAT" });
      toast("Update posted", `Visible to ${client.full_name || client.email} now.`);
      onClose();
    } catch (x) { toast("Couldn't post", x instanceof Error ? x.message : String(x), "error"); }
  };
  return (
    <Modal title={`Post update for ${client.company || client.full_name || client.email}`} onClose={onClose} onSubmit={submit}
      footer={<><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={insert.isPending}>Post update</Button></>}>
      <div className="grid gap-4">
        <Select label="Project" value={pid} onChange={(e) => setPid(e.target.value)}>
          <option value="">General</option>
          {mine.map((p) => <option key={p.id} value={p.id}>{p.code} · {p.title}</option>)}
        </Select>
        <Textarea label="Update" required autoFocus placeholder="e.g. moved the billing suite to Develop" value={msg} error={err} onChange={(e) => { setMsg(e.target.value); setErr(""); }} />
      </div>
    </Modal>
  );
}

export default function AdminClients() {
  const toast = useToast();
  const { data = [], isLoading, error } = useClients();
  const { data: projects = [] } = useProjects();
  const { data: invoices = [] } = useInvoices();
  const [q, setQ] = useState("");
  const [post, setPost] = useState<Profile | null>(null);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? data.filter((c) => [c.full_name, c.company, c.email, c.phone].some((v) => v?.toLowerCase().includes(s))) : data;
  }, [data, q]);

  const signupLink = `${window.location.origin}/login?as=client&mode=signup`;

  return (
    <>
      <PageHeader title="Clients" desc="Everyone who has a client account. New clients sign up themselves, then you assign projects and invoices."
        actions={<Button variant="secondary" onClick={() => { navigator.clipboard?.writeText(signupLink); toast("Sign-up link copied", "Send it to your client."); }}><Copy className="size-4" />Copy sign-up link</Button>} />
      <ErrorNote error={error} />
      <div className="relative mb-4 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clients" aria-label="Search clients"
          className="h-10 w-full rounded-lg border border-[#C9C6BF] bg-white pl-9 pr-3 text-sm focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/25" />
      </div>
      {isLoading ? <Skeleton className="h-64" /> : rows.length === 0 ? (
        <div className="rounded-xl bg-white shadow-card">
          <Empty icon={<Users className="size-5" />} title={data.length ? "No clients match your search" : "No clients yet"}>
            {data.length ? "Try a different name or email." : "Share the sign-up link with a client. They'll appear here as soon as they create an account."}
          </Empty>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((c) => {
            const cp = projects.filter((p) => p.client_id === c.id);
            const due = invoices.filter((i) => i.client_id === c.id && invoiceState(i) !== "paid").reduce((a, i) => a + Number(i.amount), 0);
            return (
              <li key={c.id} className="flex flex-col rounded-xl bg-white p-5 shadow-card">
                <div className="flex items-start gap-3">
                  <Avatar name={c.company || c.full_name || c.email} square />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{c.company || c.full_name || "Unnamed client"}</p>
                    <p className="truncate text-[13px] text-ink-2">{c.full_name}{c.full_name && " · "}{c.email}</p>
                  </div>
                </div>
                <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-cream-200 py-2"><dt className="text-[11px] font-semibold text-ink-3">Projects</dt><dd className="font-bold tabular-nums">{cp.length}</dd></div>
                  <div className="rounded-lg bg-cream-200 py-2"><dt className="text-[11px] font-semibold text-ink-3">Due</dt><dd className="truncate px-1 font-bold tabular-nums">{inr(due)}</dd></div>
                  <div className="rounded-lg bg-cream-200 py-2"><dt className="text-[11px] font-semibold text-ink-3">Since</dt><dd className="truncate px-1 text-[13px] font-semibold">{fmtDate(c.created_at).replace(/ \d{4}$/, "")}</dd></div>
                </dl>
                {c.phone && <p className="mt-3 text-[13px] text-ink-2">{c.phone}</p>}
                <div className="mt-4 flex gap-2 border-t border-line pt-4">
                  <Button size="sm" variant="secondary" onClick={() => setPost(c)}><MessageSquarePlus className="size-4" />Post update</Button>
                  <a href={`mailto:${c.email}`} className="inline-flex h-8 items-center rounded-lg px-3 text-[13px] font-semibold text-brand hover:bg-brand-50">Email</a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {post && <PostUpdate client={post} onClose={() => setPost(null)} />}
    </>
  );
}
