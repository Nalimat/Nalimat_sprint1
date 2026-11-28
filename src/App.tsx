import { lazy, Suspense, useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { RequireRole } from "./auth/RequireRole";
import { useAuth } from "./auth/AuthProvider";
import { FullPageSpinner } from "./components/ui/Spinner";
import Home from "./pages/Home";
import Login from "./pages/Login";

// Dashboards are split into their own chunks so the public site loads fast.
const ClientLayout = lazy(() => import("./pages/client/ClientLayout"));
const ClientHome = lazy(() => import("./pages/client/ClientHome"));
const ClientProjects = lazy(() => import("./pages/client/ClientPages").then((m) => ({ default: m.ClientProjects })));
const ClientInvoices = lazy(() => import("./pages/client/ClientPages").then((m) => ({ default: m.ClientInvoices })));
const ClientSupport = lazy(() => import("./pages/client/ClientPages").then((m) => ({ default: m.ClientSupport })));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminOverview = lazy(() => import("./pages/admin/AdminOverview"));
const AdminClients = lazy(() => import("./pages/admin/AdminClients"));
const AdminProjects = lazy(() => import("./pages/admin/AdminProjects"));
const AdminInvoices = lazy(() => import("./pages/admin/AdminInvoices"));
const AdminRequests = lazy(() => import("./pages/admin/AdminRequests"));
const Account = lazy(() => import("./pages/Account"));

function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-white px-6 text-center">
      <div>
        <p className="text-sm font-bold text-teal">404</p>
        <h1 className="mt-2 text-2xl font-bold">Page not found</h1>
        <p className="mt-2 text-ink-2">The page you're looking for doesn't exist.</p>
        <Link to="/" className="mt-6 inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white">Go home</Link>
      </div>
    </div>
  );
}

export default function App() {
  const { session } = useAuth();
  const qc = useQueryClient();
  const loc = useLocation();
  // Clear cached data when the signed-in user changes.
  useEffect(() => { qc.clear(); }, [session?.user.id, qc]);
  useEffect(() => { if (!loc.hash) window.scrollTo(0, 0); }, [loc.pathname, loc.hash]);

  return (
    <Suspense fallback={<FullPageSpinner />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/portal" element={<RequireRole role="client"><ClientLayout /></RequireRole>}>
          <Route index element={<ClientHome />} />
          <Route path="projects" element={<ClientProjects />} />
          <Route path="invoices" element={<ClientInvoices />} />
          <Route path="support" element={<ClientSupport />} />
          <Route path="account" element={<Account />} />
        </Route>
        <Route path="/admin" element={<RequireRole role="admin"><AdminLayout /></RequireRole>}>
          <Route index element={<AdminOverview />} />
          <Route path="clients" element={<AdminClients />} />
          <Route path="projects" element={<AdminProjects />} />
          <Route path="invoices" element={<AdminInvoices />} />
          <Route path="requests" element={<AdminRequests />} />
          <Route path="account" element={<Account />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
