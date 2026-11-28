import { useState } from "react";
import { LifeBuoy } from "lucide-react";
import { Skeleton, TicketList } from "../../components/domain";
import { Empty, ErrorNote, PageHeader } from "../../components/ui/Card";
import { useToast } from "../../components/ui/Toast";
import { useClients, useProjects, useTickets, useWrite } from "../../lib/queries";
import type { Ticket } from "../../lib/types";

const LABEL: Record<Ticket["status"], string> = { open: "Open", progress: "In progress", resolved: "Resolved" };

export default function AdminRequests() {
  const toast = useToast();
  const { data = [], isLoading, error } = useTickets();
  const { data: clients = [] } = useClients();
  const { data: projects = [] } = useProjects();
  const { update } = useWrite("tickets");
  const [filter, setFilter] = useState<"open" | "progress" | "resolved" | "all">("open");
  const rows = data.filter((t) => filter === "all" || t.status === filter);
  const count = (s: Ticket["status"]) => data.filter((t) => t.status === s).length;

  return (
    <>
      <PageHeader title="Requests" desc="Support requests from clients arrive here live. Update the status so clients know where things stand." />
      <ErrorNote error={error} />
      <div className="mb-4 inline-flex flex-wrap rounded-lg border border-line bg-white p-0.5">
        {(["open", "progress", "resolved", "all"] as const).map((k) => (
          <button key={k} onClick={() => setFilter(k)} className={`h-8 rounded-md px-3 text-[13px] font-semibold ${filter === k ? "bg-brand text-white" : "text-ink-2 hover:bg-cream-200"}`}>
            {k === "all" ? "All" : LABEL[k]}{k !== "all" && <span className="ml-1.5 opacity-80">{count(k)}</span>}
          </button>
        ))}
      </div>
      {isLoading ? <Skeleton className="h-60" /> : rows.length === 0
        ? <div className="rounded-xl bg-white shadow-card"><Empty icon={<LifeBuoy className="size-5" />} title="Nothing here">No requests with this status.</Empty></div>
        : <TicketList rows={rows} clients={clients} projects={projects} actions={(t) => (
            <select aria-label={`Status of ${t.code}`} value={t.status}
              onChange={(e) => {
                const status = e.target.value as Ticket["status"];
                update.mutate({ id: t.id, status }, { onSuccess: () => toast("Status updated", `${t.code} is now ${LABEL[status].toLowerCase()}.`), onError: (x) => toast("Couldn't update", x.message, "error") });
              }}
              className="h-9 rounded-lg border border-[#C9C6BF] bg-white px-2.5 text-sm font-medium focus:border-teal focus:outline-none">
              <option value="open">Open</option><option value="progress">In progress</option><option value="resolved">Resolved</option>
            </select>
          )} />}
    </>
  );
}
