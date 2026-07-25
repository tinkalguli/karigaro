import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { adminApi } from "@/services/adminApi";
import { Card, Skeleton } from "@/components/ui/Card";
import { StatusBadge, TypeBadge } from "@/components/admin/StatusBadge";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => adminApi.dashboard(),
  });

  const stats = data?.data;
  const counters = stats?.counters;

  const cards = [
    { label: "Today's bookings", value: counters?.today_bookings, tone: "text-primary-600" },
    { label: "Pending", value: counters?.pending_bookings, tone: "text-accent-600" },
    { label: "Tatkal open", value: counters?.tatkal_pending, tone: "text-accent-600" },
    { label: "Active jobs", value: counters?.active_jobs, tone: "text-secondary-600" },
    { label: "Completed", value: counters?.completed_jobs, tone: "text-secondary-600" },
    { label: "Revenue (month)", value: counters ? formatCurrency(counters.revenue_month) : undefined, tone: "text-primary-700" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
        <p className="text-sm text-slate-500">Live snapshot of Karigaro Guwahati operations.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-3 h-8 w-16" />
              </Card>
            ))
          : cards.map((card) => (
              <Card key={card.label}>
                <p className="text-sm text-slate-500">{card.label}</p>
                <p className={`mt-2 text-3xl font-bold ${card.tone}`}>{card.value ?? 0}</p>
              </Card>
            ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <h2 className="font-semibold text-slate-900 dark:text-white">Bookings — last 14 days</h2>
          <div className="mt-4 h-64">
            {stats ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.bookings_trend}>
                  <defs>
                    <linearGradient id="bookings" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={28} />
                  <Tooltip />
                  <Area type="monotone" dataKey="count" stroke="#2563eb" fill="url(#bookings)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="h-full w-full" />
            )}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="font-semibold text-slate-900 dark:text-white">Status breakdown</h2>
          <ul className="mt-4 space-y-2">
            {stats &&
              Object.entries(stats.status_breakdown).map(([status, count]) => (
                <li key={status} className="flex items-center justify-between text-sm">
                  <StatusBadge status={status as never} />
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{count}</span>
                </li>
              ))}
            {!stats && <Skeleton className="h-32 w-full" />}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 dark:text-white">Upcoming jobs</h2>
            <Link to="/admin/bookings" className="text-sm font-medium text-primary-600">
              View all
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {stats?.upcoming_jobs.map((b) => (
              <li key={b.number} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <Link to={`/admin/bookings/${b.id}`} className="font-medium text-primary-700 hover:underline">
                    {b.number}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {b.service?.name} · {formatDate(b.preferred_date)}
                  </p>
                </div>
                <TypeBadge type={b.booking_type} />
              </li>
            ))}
            {stats && stats.upcoming_jobs.length === 0 && (
              <li className="py-6 text-center text-sm text-slate-500">No upcoming jobs</li>
            )}
          </ul>
        </Card>

        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white">Recent bookings</h2>
          <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {stats?.recent_bookings.map((b) => (
              <li key={b.number} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <Link to={`/admin/bookings/${b.id}`} className="font-medium text-primary-700 hover:underline">
                    {b.number}
                  </Link>
                  <p className="text-xs text-slate-500">{b.customer?.full_name}</p>
                </div>
                <StatusBadge status={b.status} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
