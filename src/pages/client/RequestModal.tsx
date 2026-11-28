import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Input, Select, Textarea } from "../../components/ui/Field";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../components/ui/Toast";
import { useProjects, useWrite } from "../../lib/queries";

export function RequestModal({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const nav = useNavigate();
  const { data: projects = [] } = useProjects();
  const { insert } = useWrite("tickets");
  const [f, setF] = useState({ subject: "", project_id: "", priority: "Normal", details: "" });
  const [err, setErr] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!f.subject.trim()) return setErr("Add a short subject");
    try {
      const row = await insert.mutateAsync({ subject: f.subject.trim(), details: f.details.trim(), priority: f.priority, project_id: f.project_id || null }) as { code: string };
      toast("Request sent", `${row.code} · we'll reply within one working day.`);
      onClose();
      nav("/portal/support");
    } catch (x) {
      toast("Couldn't send request", x instanceof Error ? x.message : String(x), "error");
    }
  };

  return (
    <Modal title="New support request" onClose={onClose} onSubmit={submit}
      footer={<><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={insert.isPending}>Send request</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input className="sm:col-span-2" label="Subject" required autoFocus value={f.subject} maxLength={200} error={err}
          onChange={(e) => { setF({ ...f, subject: e.target.value }); setErr(""); }} />
        <Select label="Project" value={f.project_id} onChange={(e) => setF({ ...f, project_id: e.target.value })}>
          <option value="">General / not project specific</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.code} · {p.title}</option>)}
        </Select>
        <Select label="Priority" value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value })}>
          {["Low", "Normal", "High"].map((x) => <option key={x}>{x}</option>)}
        </Select>
        <Textarea className="sm:col-span-2" label="Details" placeholder="What do you need help with?" value={f.details} maxLength={5000}
          onChange={(e) => setF({ ...f, details: e.target.value })} />
      </div>
    </Modal>
  );
}
