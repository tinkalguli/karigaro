export type BookingType = "tatkal" | "normal" | "contract";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "assigned"
  | "technician_on_way"
  | "work_started"
  | "completed"
  | "cancelled";

export type TechnicianStatus = "available" | "busy" | "offline";

export interface City {
  id: number;
  name: string;
  slug: string;
  state: string;
  country: string;
  active: boolean;
  service_radius_km: number;
  center: { latitude: number | null; longitude: number | null };
}

export interface Service {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  examples: string[];
  position: number;
  active: boolean;
}

export interface Address {
  full_address: string;
  landmark: string | null;
  apartment_floor: string | null;
  formatted_address: string | null;
  latitude: number | null;
  longitude: number | null;
  google_maps_url: string | null;
}

export interface Customer {
  id: number;
  full_name: string;
  phone: string;
  whatsapp_number: string | null;
  email: string | null;
  notes?: string | null;
  created_at?: string;
  bookings_count?: number;
}

export interface Technician {
  id: number;
  full_name: string;
  phone?: string;
  email?: string | null;
  status: TechnicianStatus;
  skills: string[];
  active: boolean;
  notes?: string | null;
  current_location?: { latitude: number; longitude: number } | null;
  service_ids?: number[];
  city?: City;
}

export interface Booking {
  id?: number;
  number: string;
  booking_type: BookingType;
  status: BookingStatus;
  preferred_date: string | null;
  preferred_time_slot: string | null;
  tatkal_fee_amount: number;
  created_at: string;
  customer_name?: string;
  description?: string;
  admin_notes?: string | null;
  cancellation_reason?: string | null;
  service?: Service;
  customer?: Customer;
  technician?: Technician | null;
  address?: Address | null;
  city?: City;
  payments?: Payment[];
  photos?: { id: number; caption: string | null; url: string }[];
  confirmed_at?: string | null;
  assigned_at?: string | null;
  started_at?: string | null;
  completed_at?: string | null;
  cancelled_at?: string | null;
}

export interface Payment {
  id: number;
  amount: number;
  currency: string;
  status: string;
  payment_method: string | null;
  paid_at: string | null;
}

export interface AvailableDate {
  date: string;
  label: string;
  slots: string[];
}

export interface BookingOptions {
  tatkal_fee: number;
  tatkal_arrival_window: string;
  cutoff_hour: number;
  available_dates: AvailableDate[];
  support_phone: string;
  support_email: string;
}

export interface Setting {
  key: string;
  value: unknown;
  value_type: string;
  description: string | null;
  updated_at: string;
}

export interface PaginationMeta {
  page: number;
  pages: number;
  count: number;
  per_page: number;
}

export interface ApiSuccess<T> {
  data: T;
  meta?: PaginationMeta & Record<string, unknown>;
}

export interface ApiErrorBody {
  error: { message: string; details?: Record<string, string[]> };
}

export interface DashboardData {
  counters: {
    today_bookings: number;
    tatkal_pending: number;
    pending_bookings: number;
    active_jobs: number;
    completed_jobs: number;
    revenue_month: number;
    revenue_total: number;
    customers_total: number;
  };
  status_breakdown: Record<string, number>;
  bookings_trend: { date: string; count: number }[];
  upcoming_jobs: Booking[];
  recent_bookings: Booking[];
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: string;
  active: boolean;
  last_login_at: string | null;
}
