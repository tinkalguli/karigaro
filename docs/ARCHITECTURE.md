# Karigaro architecture notes

## Request flow

1. Browser hits any non-API path → `SpaController#index` renders the React shell.
2. React Router owns client navigation (landing, `/book`, `/admin/*`).
3. Data flows through `/api/v1/*` JSON endpoints (Axios + React Query).

## Domain model

```
City ──< CityService >── Service
  │                        │
  ├── Technician ──< TechnicianService
  │
  └── Booking ── Customer
        │── Address (polymorphic)
        │── BookingPhoto (Active Storage)
        └── Payment
```

`Setting` is a key/value jsonb store for runtime configuration
(`tatkal_fee_inr`, `normal_booking_cutoff_hour`, `booking_time_slots`, …).

## Service objects

| Service | Responsibility |
|---|---|
| `Bookings::CreateBooking` | Upsert customer, validate schedule, snapshot fee, address, photos, payment |
| `Bookings::AssignTechnician` | Skill/city checks + status → assigned |
| `Bookings::UpdateStatus` | Transition table + technician availability side-effects |
| `Bookings::SchedulePolicy` | All scheduling rules from settings |
| `Auth::AuthenticateUser` | Credential check + JWT issue |
| `Admin::DashboardStats` | Aggregate counters/trends |
| `Notifications::Dispatcher` | Fan-out to channel stubs |

## Extending

- **New service category:** admin Services UI (or seed) + link to cities.
- **New city:** admin Cities UI + link services + hire technicians.
- **New notification channel:** implement `Notifications::Channels::X.deliver`.
- **OTP login:** add OTP columns/services; `User.role = customer` is reserved.
- **Live tracking:** write GPS into `technicians.current_*` from a tech app.
