import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { FolderKanban, Pencil, Plus, Trash2 } from "lucide-react";
import { ProjectCard, Skeleton } from "../../components/domain";
import { Button } from "../../components/ui/Button";
import { Empty, ErrorNote, PageHeader } from "../../components/ui/Card";
import { Input, Select } from "../../components/ui/Field";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../components/ui/Toast";
import { supabase } from "../../lib/supabase";
import { useClients, useProjects } from "../../lib/queries";
import { SERVICES, STAGES, type Milestone, type Profile, type Project } from "../../lib/types";

type MS = { id?: string; title: string; due_date: string; status: Milestone["status"] };

function ProjectModal({ project, clients, onClose }: { project?: Project; clients: Profile[]; onClose: () => void }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [f, setF] = useState({
    client_id: project?.client_id ?? clients[0]?.id ?? "",
    title: project?.title ?? "",
    service: project?.service ?? SERVICES[0],
    stage: project?.stage ?? 0,
    progress: project?.progress ?? 0,
    start_date: project?.start_date ?? "",
    due_date: project?.due_date ?? "",
    manager: project?.manager ?? "",
  });
  const [ms, setMs] = useState<MS[]>(
    (project?.milestones ?? []).map((m) => ({ id: m.id, title: m.title, due_date: m.due_date ?? "", status: m.status }))
  );
  const [err, setErr] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const setMsAt = (i: number, patch: Partial<MS>) => setMs((l) => l.map((m, j) => (j === i ? { ...m, ...patch } : m)));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const n: Record<string, string> = {};
    if (!f.client_id) n.client_id = "Pick a client";
    if (!f.title.trim()) n.title = "Add a project name";
    if (Object.keys(n).length) return setErr(n);
    setSaving(true);
    try {
      const row = { ...f, title: f.title.trim(), manager: f.manager.trim(), progress: Math.max(0, Math.min(100, Number(f.progress) || 0)), start_date: f.start_date || null, due_date: f.due_date || null };
      const res = project
        ? await supabase.from("projects").update(row).eq("id", project.id).select().single()
        : await supabase.from("projects").insert(row).select().single();
      if (res.error) throw res.error;
      const pid = res.data.id as string;
      const keep = ms.filter((m) => m.title.trim());
      const removed = (project?.milestones ?? []).filter((m) => !keep.some((k) => k.id === m.id)).map((m) => m.id);
      if (removed.length) { const r = await supabase.from("milestones").delete().in("id", removed); if (r.error) throw r.error; }
      for (const [i, m] of keep.entries()) {
        const data = { project_id: pid, title: m.title.trim(), due_date: m.due_date || null, status: m.status, sort: i };
        const r = m.id ? await supabase.from("milestones").update(data).eq("id", m.id) : await supabase.from("milestones").insert(data);
        if (r.error) throw r.error;
      }
      qc.invalidateQueries({ queryKey: ["projects"] });
      toast(project ? "Project updated" : "Project created", `${res.data.code} · ${row.title}`);
      onClose();
    } catch (x) {
      toast("Couldn't save project", x instanceof Error ? x.message : String((x as { message?: string })?.message ?? x), "error");
    } finally { setSaving(false); }
  };

  return (
    <Modal wide title={project ? `Edit ${project.code}` : "New project"} onClose={onClose} onSubmit={submit}
      footer={<><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={saving}>{project ? "Save changes" : "Create project"}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Client" required value={f.client_id} error={err.client_id} onChange={(e) => setF({ ...f, client_id: e.target.value })}>
          {clients.length === 0 && <option value="">No clients yet</option>}
          {clients.map((c) => <option key={c.id} value={c.id}>{c.company || c.full_name || c.email}</option>)}
        </Select>
        <Input label="Project name" required value={f.title} error={err.title} onChange={(e) => { setF({ ...f, title: e.target.value }); setErr({}); }} />
        <Select label="Service" value={f.service} onChange={(e) => setF({ ...f, service: e.target.value })}>{SERVICES.map((s) => <option key={s}>{s}</option>)}</Select>
        <Select label="Stage" value={f.stage} onChange={(e) => setF({ ...f, stage: Number(e.target.value), progress: Number(e.target.value) === 4 ? 100 : f.progress })}>
          {STAGES.map((s, i) => <option key={s} value={i}>{s}{i === 4 ? " (delivered)" : ""}</option>)}
        </Select>
        <Input label="Progress (%)" type="number" min={0} max={100} value={f.progress} onChange={(e) => setF({ ...f, progress: Number(e.target.value) })} />
        <Input label="Project manager" value={f.manager} onChange={(e) => setF({ ...f, manager: e.target.value })} />
        <Input label="Start date" type="date" value={f.start_date} onChange={(e) => setF({ ...f, start_date: e.target.value })} />
        <Input label="Due date" type="date" value={f.due_date} onChange={(e) => setF({ ...f, due_date: e.target.value })} />
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[13px] font-semibold text-ink-2">Milestones</p>
          <Button type="button" size="sm" variant="ghost" onClick={() => setMs((l) => [...l, { title: "", due_date: "", status: "pending" }])}><Plus className="size-4" />Add</Button>
        </div>
        {ms.length === 0 && <p className="rounded-lg bg-cream-200 px-3 py-3 text-[13px] text-ink-3">No milestones yet. Clients see these as a checklist.</p>}
        <ul className="grid gap-2">
          {ms.map((m, i) => (
            <li key={m.id ?? `n${i}`} className="grid grid-cols-[1fr_auto] gap-2 rounded-lg border border-line p-2 sm:grid-cols-[1fr_150px_130px_auto]">
              <input aria-label="Milestone" placeholder="Milestone" value={m.title} onChange={(e) => setMsAt(i, { title: e.target.value })} className="col-span-2 h-9 rounded-md border border-[#C9C6BF] px-2.5 text-sm focus:border-teal focus:outline-none sm:col-span-1" />
              <input aria-label="Due date" type="date" value={m.due_date} onChange={(e) => setMsAt(i, { due_date: e.target.value })} className="h-9 rounded-md border border-[#C9C6BF] px-2 text-sm focus:border-teal focus:outline-none" />
              <select aria-label="Status" value={m.status} onChange={(e) => setMsAt(i, { status: e.target.value as MS["status"] })} className="h-9 rounded-md border border-[#C9C6BF] px-2 text-sm focus:border-teal focus:outline-none">
                <option value="pending">Pending</option><option value="current">In progress</option><option value="done">Done</option>
              </select>
              <button type="button" onClick={() => setMs((l) => l.filter((_, j) => j !== i))} className="grid size-9 place-items-center rounded-md text-ink-3 hover:bg-coral-50 hover:text-coral-800" aria-label="Remove milestone"><Trash2 className="size-4" /></button>
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  );
}

export default function AdminProjects() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data = [], isLoading, error } = useProjects();
  const { data: clients = [] } = useClients();
  const [edit, setEdit] = useState<Project | "new" | null>(null);
  const [filter, setFilter] = useState<"active" | "delivered" | "all">("active");
  const rows = data.filter((p) => filter === "all" || (filter === "active" ? p.stage < 4 : p.stage === 4));
  const clientName = (id: string) => { const c = clients.find((x) => x.id === id); return c ? c.company || c.full_name || c.email : ""; };

  const del = async (p: Project) => {
    if (!window.confirm(`Delete ${p.code} "${p.title}"? Its milestones are deleted too. This can't be undone.`)) return;
    const { error } = await supabase.from("projects").delete().eq("id", p.id);
    if (error) return toast("Couldn't delete", error.message, "error");
    qc.invalidateQueries({ queryKey: ["projects"] });
    toast("Project deleted", p.code);
  };

  return (
    <>
      <PageHeader title="Projects" desc="Create projects for clients and keep stages, progress and milestones up to date. Clients see changes instantly."
        actions={<Button onClick={() => setEdit("new")} disabled={!clients.length} title={clients.length ? undefined : "A client needs to sign up first"}><Plus className="size-4" />New project</Button>} />
      <ErrorNote error={error} />
      <div className="mb-4 inline-flex rounded-lg border border-line bg-white p-0.5">
        {(["active", "delivered", "all"] as const).map((k) => (
          <button key={k} onClick={() => setFilter(k)} className={`h-8 rounded-md px-3 text-[13px] font-semibold capitalize ${filter === k ? "bg-brand text-white" : "text-ink-2 hover:bg-cream-200"}`}>{k}</button>
        ))}
      </div>
      {isLoading ? <div className="grid gap-5 lg:grid-cols-2"><Skeleton className="h-80" /><Skeleton className="h-80" /></div>
        : rows.length === 0 ? <div className="rounded-xl bg-white shadow-card"><Empty icon={<FolderKanban className="size-5" />} title="No projects here">{clients.length ? "Create a project and assign it to a client." : "Once a client signs up, you can create their first project."}</Empty></div>
        : <div className="grid gap-5 lg:grid-cols-2">
            {rows.map((p) => (
              <ProjectCard key={p.id} p={p} client={clientName(p.client_id)} actions={<>
                <Button size="sm" variant="secondary" onClick={() => setEdit(p)}><Pencil className="size-3.5" />Edit</Button>
                <Button size="sm" variant="ghost" className="text-coral-800 hover:bg-coral-50" onClick={() => del(p)}><Trash2 className="size-3.5" />Delete</Button>
              </>} />
            ))}
          </div>}
      {edit && <ProjectModal project={edit === "new" ? undefined : edit} clients={clients} onClose={() => setEdit(null)} />}
    </>
  );
}
