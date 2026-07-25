import { getData, patchData, postData } from "@/lib/api";
import type {
  Booking,
  Customer,
  DashboardData,
  PaginationMeta,
  Service,
  Setting,
  Technician,
  User,
} from "@/types";

export const adminApi = {
  login: (email: string, password: string) =>
    postData<{ user: User; token: string }>("/auth/login", { email, password }),
  me: () => getData<User>("/auth/me"),

  dashboard: () => getData<DashboardData>("/admin/dashboard"),
  reports: (params?: Record<string, string>) => getData<Record<string, unknown>>("/admin/reports", params),

  bookings: (params?: Record<string, string | number | undefined>) =>
    getData<Booking[]>("/admin/bookings", params),
  booking: (id: number) => getData<Booking>(`/admin/bookings/${id}`),
  updateBooking: (id: number, booking: { admin_notes?: string }) =>
    patchData<Booking>(`/admin/bookings/${id}`, { booking }),
  assignTechnician: (id: number, technicianId: number) =>
    patchData<Booking>(`/admin/bookings/${id}/assign_technician`, { technician_id: technicianId }),
  updateStatus: (id: number, status: string, reason?: string) =>
    patchData<Booking>(`/admin/bookings/${id}/update_status`, { status, reason }),

  customers: (params?: Record<string, string | number | undefined>) =>
    getData<Customer[]>("/admin/customers", params),
  customer: (id: number) =>
    getData<{ customer: Customer; bookings: Booking[] }>(`/admin/customers/${id}`),

  services: () => getData<Service[]>("/admin/services"),
  createService: (payload: Record<string, unknown>) => postData<Service>("/admin/services", payload),
  updateService: (id: number, payload: Record<string, unknown>) =>
    patchData<Service>(`/admin/services/${id}`, payload),

  technicians: (params?: Record<string, string | number | undefined>) =>
    getData<Technician[]>("/admin/technicians", params),
  createTechnician: (payload: Record<string, unknown>) =>
    postData<Technician>("/admin/technicians", payload),
  updateTechnician: (id: number, payload: Record<string, unknown>) =>
    patchData<Technician>(`/admin/technicians/${id}`, payload),

  settings: () => getData<Setting[]>("/admin/settings"),
  updateSetting: (key: string, value: unknown) =>
    patchData<Setting>(`/admin/settings/${key}`, { setting: { value } }),
};

export type { PaginationMeta };
