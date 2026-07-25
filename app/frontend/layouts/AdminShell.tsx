import { Navigate, Outlet } from "react-router-dom";
import { getAuthToken } from "@/lib/api";

export default function AdminShell() {
  if (!getAuthToken()) return <Navigate to="/admin/login" replace />;
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Outlet />
    </div>
  );
}
