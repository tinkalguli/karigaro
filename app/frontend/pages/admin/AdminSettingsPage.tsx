import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/services/adminApi";
import { ApiError } from "@/lib/api";
import { Card, Skeleton } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useState } from "react";

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: () => adminApi.settings(),
  });
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: ({ key, value, valueType }: { key: string; value: unknown; valueType: string }) => {
      let parsed: unknown = value;
      if (valueType === "integer") parsed = Number(value);
      else if (valueType === "json") parsed = JSON.parse(String(value));
      else if (valueType === "boolean") parsed = value === "true" || value === true;
      return adminApi.updateSetting(key, parsed);
    },
    onSuccess: () => {
      setMessage("Setting saved");
      setError(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
      queryClient.invalidateQueries({ queryKey: ["booking-options"] });
    },
    onError: (err: unknown) => setError(err instanceof ApiError ? err.message : "Save failed"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-sm text-slate-500">
          Business rules live here — tatkal fee, cutoff hour, slots. Never hardcode them.
        </p>
      </div>

      {message && <p className="rounded-xl bg-secondary-50 px-4 py-2 text-sm text-secondary-800">{message}</p>}
      {error && <p className="rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      <div className="space-y-4">
        {isLoading &&
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <Skeleton className="h-5 w-40" />
              <Skeleton className="mt-3 h-10 w-full" />
            </Card>
          ))}
        {data?.data.map((setting) => {
          const draft =
            drafts[setting.key] ??
            (typeof setting.value === "string" ? setting.value : JSON.stringify(setting.value));
          return (
            <Card key={setting.key}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-mono text-sm font-semibold text-primary-700">{setting.key}</h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{setting.description}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-500 dark:bg-slate-800">
                  {setting.value_type}
                </span>
              </div>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <textarea
                  value={draft}
                  onChange={(e) => setDrafts({ ...drafts, [setting.key]: e.target.value })}
                  rows={setting.value_type === "json" ? 4 : 1}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
                />
                <Button
                  size="sm"
                  loading={mutation.isPending}
                  onClick={() =>
                    mutation.mutate({
                      key: setting.key,
                      value: drafts[setting.key] ?? draft,
                      valueType: setting.value_type,
                    })
                  }
                >
                  Save
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
