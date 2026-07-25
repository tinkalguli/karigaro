import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/services/adminApi";
import { ApiError } from "@/lib/api";
import { Card, Skeleton } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { TechStatusBadge } from "@/components/admin/StatusBadge";

export default function AdminTechniciansPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "technicians"],
    queryFn: () => adminApi.technicians({ per_page: 100 }),
  });
  const servicesQuery = useQuery({
    queryKey: ["admin", "services"],
    queryFn: () => adminApi.services(),
  });

  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    skills: "",
    service_ids: [] as number[],
  });

  const createMutation = useMutation({
    mutationFn: () =>
      adminApi.createTechnician({
        technician: {
          full_name: form.full_name,
          phone: form.phone,
          email: form.email || undefined,
          city_id: 1,
          status: "available",
          skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
          active: true,
        },
        service_ids: form.service_ids,
      }),
    onSuccess: () => {
      setShowForm(false);
      queryClient.invalidateQueries({ queryKey: ["admin", "technicians"] });
    },
    onError: (err: unknown) => setError(err instanceof ApiError ? err.message : "Create failed"),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Technicians</h1>
          <p className="text-sm text-slate-500">Workforce for Guwahati (and future cities).</p>
        </div>
        <Button size="sm" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Cancel" : "Add technician"}
        </Button>
      </div>

      {showForm && (
        <Card className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input
              label="Skills (comma separated)"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
            />
          </div>
          <fieldset>
            <legend className="text-sm font-medium">Services</legend>
            <div className="mt-2 flex flex-wrap gap-3">
              {servicesQuery.data?.data.map((s) => (
                <label key={s.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.service_ids.includes(s.id)}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        service_ids: e.target.checked
                          ? [...form.service_ids, s.id]
                          : form.service_ids.filter((id) => id !== s.id),
                      })
                    }
                  />
                  {s.name}
                </label>
              ))}
            </div>
          </fieldset>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button loading={createMutation.isPending} onClick={() => createMutation.mutate()}>
            Create technician
          </Button>
        </Card>
      )}

      <Card className="!p-0 overflow-hidden">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900/80">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Skills</th>
              <th className="px-4 py-3">City</th>
            </tr>
          </thead>
          <tbody>
            {isLoading &&
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={5} className="px-4 py-3">
                    <Skeleton className="h-5 w-full" />
                  </td>
                </tr>
              ))}
            {data?.data.map((t) => (
              <tr key={t.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                <td className="px-4 py-3 font-medium">{t.full_name}</td>
                <td className="px-4 py-3">{t.phone}</td>
                <td className="px-4 py-3">
                  <TechStatusBadge status={t.status} />
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">{t.skills.join(", ")}</td>
                <td className="px-4 py-3">{t.city?.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
