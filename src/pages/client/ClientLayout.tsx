import { useState } from "react";
import { FolderKanban, LayoutDashboard, LifeBuoy, Mail, Plus, Receipt, UserRound } from "lucide-react";
import { useAuth } from "../../auth/AuthProvider";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Button } from "../../components/ui/Button";
import { invoiceState } from "../../lib/format";
import { useInvoices, useRealtime, useTickets } from "../../lib/queries";
import { RequestModal } from "./RequestModal";

export default function ClientLayout() {
  const { profile } = useAuth();
  const { data: inv = [] } = useInvoices();
  const { data: tickets = [] } = useTickets();
  const [req, setReq] = useState(false);
  useRealtime(["projects", "milestones", "invoices", "tickets", "updates"]);

  const unpaid = inv.filter((i) => invoiceState(i) !== "paid").length;
  const open = tickets.filter((t) => t.status !== "resolved").length;

  return (
    <>
      <DashboardLayout
        tag="Client portal"
        accountPath="/portal/account"
        workspace={{ name: profile?.company || profile?.full_name || "My account", type: "Client account" }}
        topAction={<Button size="sm" onClick={() => setReq(true)}><Plus className="size-4" /><span className="hidden sm:inline">New request</span></Button>}
        groups={[
          { items: [{ to: "/portal", label: "Home", icon: LayoutDashboard, end: true }] },
          { heading: "Work", items: [{ to: "/portal/projects", label: "My projects", icon: FolderKanban }] },
          { heading: "Billing", items: [{ to: "/portal/invoices", label: "Invoices", icon: Receipt, badge: unpaid }] },
          { heading: "Help", items: [{ to: "/portal/support", label: "Support", icon: LifeBuoy, badge: open }, { to: "/portal/account", label: "Account", icon: UserRound }] },
        ]}
        aside={
          <div className="rounded-xl bg-white p-4 shadow-card">
            <p className="font-semibold text-ink">Need a hand?</p>
            <p className="mt-1 text-[13px] text-ink-2">Our team usually replies within one working day.</p>
            <a href="mailto:info@nalimat.com" className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[13px] font-semibold hover:bg-cream-200"><Mail className="size-3.5" />Email us</a>
          </div>
        }
      />
      {req && <RequestModal onClose={() => setReq(false)} />}
    </>
  );
}
