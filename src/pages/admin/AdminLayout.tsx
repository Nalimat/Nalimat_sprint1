import { FolderKanban, LayoutDashboard, LifeBuoy, Receipt, UserRound, Users } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { useRealtime, useTickets } from "../../lib/queries";

export default function AdminLayout() {
  const { data: tickets = [] } = useTickets();
  useRealtime(["projects", "milestones", "invoices", "tickets", "updates", "profiles"]);
  const open = tickets.filter((t) => t.status === "open").length;
  return (
    <DashboardLayout
      tag="Admin"
      accountPath="/admin/account"
      workspace={{ name: "NALIMAT Technology", type: "Admin console" }}
      groups={[
        { items: [{ to: "/admin", label: "Overview", icon: LayoutDashboard, end: true }] },
        { heading: "Work", items: [{ to: "/admin/clients", label: "Clients", icon: Users }, { to: "/admin/projects", label: "Projects", icon: FolderKanban }] },
        { heading: "Billing", items: [{ to: "/admin/invoices", label: "Invoices", icon: Receipt }] },
        { heading: "Support", items: [{ to: "/admin/requests", label: "Requests", icon: LifeBuoy, badge: open }] },
        { heading: "You", items: [{ to: "/admin/account", label: "Account", icon: UserRound }] },
      ]}
    />
  );
}
