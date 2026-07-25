import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { adminApi } from "@/services/adminApi";
import { Card, Skeleton } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";

export default function AdminReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "reports"],
    queryFn: () => adminApi.reports(),
  });

  const report = data?.data as
    | {
        range: { from: string; to: string };
        totals: { bookings: number; completed: number; cancelled: number; revenue: number };
        by_type: Record<string, number>;
        by_status: Record<string, number>;
        by_service: Record<string, number>;
        revenue_by_day: { date: string; amount: number }[];
      }
    | undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Reports</h1>
        <p className="text-sm text-slate-500">
          {report ? `${report.range.from} → ${report.range.to}` : "Last 30 days"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <Skeleton className="h-4 w-20" />
                <Skeleton className="mt-3 h-8 w-16" />
              </Card>
            ))
          : report &&
            [
              { label: "Bookings", value: report.totals.bookings },
              { label: "Completed", value: report.totals.completed },
              { label: "Cancelled", value: report.totals.cancelled },
              { label: "Revenue", value: formatCurrency(report.totals.revenue) },
            ].map((card) => (
              <Card key={card.label}>
                <p className="text-sm text-slate-500">{card.label}</p>
                <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{card.value}</p>
              </Card>
            ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Revenue by day</h2>
          <div className="mt-4 h-64">
            {report ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.revenue_by_day}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => String(v).slice(5)} />
                  <YAxis tick={{ fontSize: 11 }} width={40} />
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                  <Bar dataKey="amount" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="h-full w-full" />
            )}
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold">By service</h2>
          <ul className="mt-4 space-y-2">
            {report &&
              Object.entries(report.by_service).map(([name, count]) => (
                <li key={name} className="flex justify-between text-sm">
                  <span>{name}</span>
                  <span className="font-semibold">{count}</span>
                </li>
              ))}
            {report && Object.keys(report.by_service).length === 0 && (
              <li className="text-sm text-slate-500">No data yet</li>
            )}
          </ul>
          <h2 className="mt-6 font-semibold">By type</h2>
          <ul className="mt-2 space-y-2">
            {report &&
              Object.entries(report.by_type).map(([name, count]) => (
                <li key={name} className="flex justify-between text-sm capitalize">
                  <span>{name}</span>
                  <span className="font-semibold">{count}</span>
                </li>
              ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
