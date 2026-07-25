import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/services/adminApi";
import { ApiError } from "@/lib/api";
import { Card, Badge, Skeleton } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";

export default function AdminServicesPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "services"],
    queryFn: () => adminApi.services(),
  });
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", description: "", icon: "bolt", examples: "" });

  const createMutation = useMutation({
    mutationFn: () =>
      adminApi.createService({
        service: {
          name: form.name,
          description: form.description,
          icon: form.icon,
          examples: form.examples.split("\n").map((s) => s.trim()).filter(Boolean),
          active: true,
        },
        city_ids: [1],
      }),
    onSuccess: () => {
      setShowForm(false);
      setForm({ name: "", description: "", icon: "bolt", examples: "" });
      queryClient.invalidateQueries({ queryKey: ["admin", "services"] });
    },
    onError: (err: unknown) => setError(err instanceof ApiError ? err.message : "Create failed"),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      adminApi.updateService(id, { service: { active } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "services"] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Services</h1>
          <p className="text-sm text-slate-500">Add offerings without shipping new code.</p>
        </div>
        <Button size="sm" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Cancel" : "Add service"}
        </Button>
      </div>

      {showForm && (
        <Card className="space-y-3">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Textarea
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <Input label="Icon key" hint="e.g. bolt, wifi" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          <Textarea
            label="Examples (one per line)"
            value={form.examples}
            onChange={(e) => setForm({ ...form, examples: e.target.value })}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button loading={createMutation.isPending} onClick={() => createMutation.mutate()}>
            Create service
          </Button>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {isLoading &&
          [0, 1].map((i) => (
            <Card key={i}>
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="mt-3 h-16 w-full" />
            </Card>
          ))}
        {data?.data.map((service) => (
          <Card key={service.id}>
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{service.name}</h2>
              <Badge tone={service.active ? "secondary" : "slate"}>
                {service.active ? "Active" : "Inactive"}
              </Badge>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{service.description}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {service.examples.map((ex) => (
                <li key={ex} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs dark:bg-slate-800">
                  {ex}
                </li>
              ))}
            </ul>
            <Button
              className="mt-4"
              size="sm"
              variant="outline"
              loading={toggleMutation.isPending}
              onClick={() => toggleMutation.mutate({ id: service.id, active: !service.active })}
            >
              {service.active ? "Deactivate" : "Activate"}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
