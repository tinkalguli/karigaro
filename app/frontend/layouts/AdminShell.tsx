import { NavLink, Navigate, Outlet } from "react-router-dom";
import {
  ChartBarIcon,
  ClipboardDocumentListIcon,
  Cog6ToothIcon,
  HomeIcon,
  UsersIcon,
  WrenchScrewdriverIcon,
  UserGroupIcon,
  ArrowRightOnRectangleIcon,
} from "@heroicons/react/24/outline";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { getAuthToken } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/Card";

const nav = [
  { to: "/admin", label: "Dashboard", icon: HomeIcon, end: true },
  { to: "/admin/bookings", label: "Bookings", icon: ClipboardDocumentListIcon },
  { to: "/admin/customers", label: "Customers", icon: UsersIcon },
  { to: "/admin/services", label: "Services", icon: WrenchScrewdriverIcon },
  { to: "/admin/technicians", label: "Technicians", icon: UserGroupIcon },
  { to: "/admin/reports", label: "Reports", icon: ChartBarIcon },
  { to: "/admin/settings", label: "Settings", icon: Cog6ToothIcon },
];

function ShellInner() {
  const { user, isLoading, logout } = useAuth();

  if (!getAuthToken()) return <Navigate to="/admin/login" replace />;
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Skeleton className="h-10 w-10 rounded-full" />
      </div>
    );
  }
  if (!user) return <Navigate to="/admin/login" replace />;

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-5 dark:border-slate-800">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-sm font-bold text-white">
            F
          </span>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">Karigaro</p>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">Admin</p>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 p-3" aria-label="Admin">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  isActive
                    ? "bg-primary-50 text-primary-700 dark:bg-primary-950 dark:text-primary-300"
                    : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800",
                )
              }
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{user.full_name}</p>
          <p className="truncate text-xs text-slate-500">{user.email}</p>
          <button
            type="button"
            onClick={logout}
            className="mt-3 flex w-full items-center gap-2 rounded-xl px-2 py-2 text-sm text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ArrowRightOnRectangleIcon className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-2 overflow-x-auto border-b border-slate-200 bg-white/90 px-3 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-900/90">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold",
                  isActive ? "bg-primary-600 text-white" : "bg-slate-100 text-slate-600 dark:bg-slate-800",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function AdminShell() {
  return (
    <AuthProvider>
      <ShellInner />
    </AuthProvider>
  );
}
