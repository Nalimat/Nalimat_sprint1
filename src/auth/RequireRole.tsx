import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthProvider";
import type { Role } from "../lib/types";
import { FullPageSpinner } from "../components/ui/Spinner";

export const HOME_FOR: Record<Role, string> = { admin: "/admin", client: "/portal" };

export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { session, profile, loading } = useAuth();
  if (loading || (session && !profile)) return <FullPageSpinner />;
  if (!session || !profile) return <Navigate to={`/login?as=${role}`} replace />;
  if (profile.role !== role) return <Navigate to={HOME_FOR[profile.role]} replace />;
  return <>{children}</>;
}
