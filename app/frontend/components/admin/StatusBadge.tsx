import { Badge } from "@/components/ui/Card";
import { humanize } from "@/lib/utils";
import type { BookingStatus, BookingType, TechnicianStatus } from "@/types";

const statusTone: Record<BookingStatus, "primary" | "secondary" | "accent" | "slate" | "danger"> = {
  pending: "accent",
  confirmed: "primary",
  assigned: "primary",
  technician_on_way: "secondary",
  work_started: "secondary",
  completed: "secondary",
  cancelled: "danger",
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return <Badge tone={statusTone[status] || "slate"}>{humanize(status)}</Badge>;
}

export function TypeBadge({ type }: { type: BookingType }) {
  const tone = type === "tatkal" ? "accent" : type === "contract" ? "secondary" : "primary";
  return <Badge tone={tone}>{humanize(type)}</Badge>;
}

export function TechStatusBadge({ status }: { status: TechnicianStatus }) {
  const tone = status === "available" ? "secondary" : status === "busy" ? "accent" : "slate";
  return <Badge tone={tone}>{humanize(status)}</Badge>;
}
