import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import { adminApi } from "@/services/adminApi";
import { ApiError } from "@/lib/api";
import { Card, Skeleton } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge, TypeBadge } from "@/components/admin/StatusBadge";
import { formatCurrency, formatDateTime, humanize } from "@/lib/utils";
import type { BookingStatus } from "@/types";

const nextStatuses: Partial<Record<BookingStatus, BookingStatus[]>> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["assigned", "cancelled"],
  assigned: ["technician_on_way", "work_started", "cancelled"],
  technician_on_way: ["work_started", "cancelled"],
  work_started: ["completed", "cancelled"],
};

export default function AdminBookingDetailPage() {
  const { id = "" } = useParams();
  const bookingId = Number(id);
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [technicianId, setTechnicianId] = useState("");
  const [cancelReason, setCancelReason] = useState("");

  const bookingQuery = useQuery({
    queryKey: ["admin", "booking", bookingId],
    queryFn: async () => {
      const res = await adminApi.booking(bookingId);
      setNotes(res.data.admin_notes || "");
      return res;
    },
    enabled: Number.isFinite(bookingId),
  });

  const techniciansQuery = useQuery({
    queryKey: ["admin", "technicians", bookingQuery.data?.data.city?.id, bookingQuery.data?.data.service?.id],
    queryFn: () =>
      adminApi.technicians({
        city_id: bookingQuery.data?.data.city?.id,
        service_id: bookingQuery.data?.data.service?.id,
        per_page: 100,
      }),
    enabled: !!bookingQuery.data,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "booking", bookingId] });
    queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  };

  const statusMutation = useMutation({
    mutationFn: ({ status, reason }: { status: string; reason?: string }) =>
      adminApi.updateStatus(bookingId, status, reason),
    onSuccess: () => {
      setError(null);
      invalidate();
    },
    onError: (err: unknown) => setError(err instanceof ApiError ? err.message : "Update failed"),
  });

  const assignMutation = useMutation({
    mutationFn: () => adminApi.assignTechnician(bookingId, Number(technicianId)),
    onSuccess: () => {
      setError(null);
      invalidate();
    },
    onError: (err: unknown) => setError(err instanceof ApiError ? err.message : "Assignment failed"),
  });

  const notesMutation = useMutation({
    mutationFn: () => adminApi.updateBooking(bookingId, { admin_notes: notes }),
    onSuccess: () => {
      setError(null);
      invalidate();
    },
    onError: (err: unknown) => setError(err instanceof ApiError ? err.message : "Could not save notes"),
  });

  const booking = bookingQuery.data?.data;

  if (bookingQuery.isLoading) {
    return (
      <Card>
        <Skeleton className="h-8 w-48" />
        <Skeleton className="mt-4 h-40 w-full" />
      </Card>
    );
  }

  if (!booking) {
    return (
      <Card>
        <p>Booking not found.</p>
        <Link to="/admin/bookings" className="text-primary-600">
          Back
        </Link>
      </Card>
    );
  }

  const transitions = nextStatuses[booking.status] || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to="/admin/bookings" className="text-sm text-primary-600 hover:underline">
            ← Bookings
          </Link>
          <h1 className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white">{booking.number}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <StatusBadge status={booking.status} />
            <TypeBadge type={booking.booking_type} />
          </div>
        </div>
        <p className="text-sm text-slate-500">Created {formatDateTime(booking.created_at)}</p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <h2 className="font-semibold text-slate-900 dark:text-white">Customer &amp; job</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
              <div>
                <dt className="text-slate-500">Name</dt>
                <dd className="font-medium">{booking.customer?.full_name}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Phone</dt>
                <dd className="font-medium">{booking.customer?.phone}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Service</dt>
                <dd className="font-medium">{booking.service?.name}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Schedule</dt>
                <dd className="font-medium">
                  {booking.preferred_date || "—"} {booking.preferred_time_slot}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-slate-500">Description</dt>
                <dd className="mt-1 whitespace-pre-wrap">{booking.description}</dd>
              </div>
            </dl>
          </Card>

          <Card>
            <h2 className="font-semibold text-slate-900 dark:text-white">Location</h2>
            {booking.address ? (
              <div className="mt-3 space-y-2 text-sm">
                <p>{booking.address.full_address}</p>
                {booking.address.landmark && <p className="text-slate-500">Landmark: {booking.address.landmark}</p>}
                {booking.address.apartment_floor && (
                  <p className="text-slate-500">Floor: {booking.address.apartment_floor}</p>
                )}
                {booking.address.google_maps_url && (
                  <a
                    href={booking.address.google_maps_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-primary-600 hover:underline"
                  >
                    Open in Google Maps <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                  </a>
                )}
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-500">No address on file.</p>
            )}
          </Card>

          <Card>
            <h2 className="font-semibold text-slate-900 dark:text-white">Admin notes</h2>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-3 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              rows={4}
            />
            <Button className="mt-3" size="sm" loading={notesMutation.isPending} onClick={() => notesMutation.mutate()}>
              Save notes
            </Button>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="font-semibold text-slate-900 dark:text-white">Assign technician</h2>
            <p className="mt-1 text-xs text-slate-500">
              Current: {booking.technician?.full_name || "Unassigned"}
            </p>
            <select
              value={technicianId}
              onChange={(e) => setTechnicianId(e.target.value)}
              className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">Select technician…</option>
              {techniciansQuery.data?.data.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name} ({t.status})
                </option>
              ))}
            </select>
            <Button
              className="mt-3 w-full"
              size="sm"
              disabled={!technicianId}
              loading={assignMutation.isPending}
              onClick={() => assignMutation.mutate()}
            >
              Assign
            </Button>
          </Card>

          <Card>
            <h2 className="font-semibold text-slate-900 dark:text-white">Update status</h2>
            <div className="mt-3 flex flex-col gap-2">
              {transitions
                .filter((s) => s !== "cancelled")
                .map((status) => (
                  <Button
                    key={status}
                    variant="outline"
                    size="sm"
                    loading={statusMutation.isPending}
                    onClick={() => statusMutation.mutate({ status })}
                  >
                    Mark {humanize(status)}
                  </Button>
                ))}
              {transitions.includes("cancelled") && (
                <div className="mt-2 space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <input
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="Cancellation reason"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                  <Button
                    variant="danger"
                    size="sm"
                    className="w-full"
                    loading={statusMutation.isPending}
                    onClick={() => statusMutation.mutate({ status: "cancelled", reason: cancelReason })}
                  >
                    Cancel booking
                  </Button>
                </div>
              )}
              {transitions.length === 0 && (
                <p className="text-sm text-slate-500">No further transitions from {humanize(booking.status)}.</p>
              )}
            </div>
          </Card>

          {booking.tatkal_fee_amount > 0 && (
            <Card>
              <h2 className="font-semibold">Tatkal fee</h2>
              <p className="mt-2 text-2xl font-bold text-accent-600">
                {formatCurrency(booking.tatkal_fee_amount)}
              </p>
              {booking.payments?.map((p) => (
                <p key={p.id} className="mt-1 text-xs text-slate-500">
                  Payment {p.status}
                </p>
              ))}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
