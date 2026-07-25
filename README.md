# Karigaro

**Reliable Home Services in Guwahati**

A production-ready service booking platform (Urban Company–style) initially focused on Guwahati, Assam, India. Rails serves the React SPA — one deployable unit.

| | |
|---|---|
| Backend | Ruby on Rails 8 · PostgreSQL · Sidekiq-ready · JWT · Active Storage |
| Frontend | React 19 · TypeScript · Vite · Tailwind CSS v4 · React Query · Framer Motion |
| Area | Guwahati first — multi-city via configuration, not code |

---

## Quick start

### Prerequisites

- Ruby 3.3+
- Node.js 20+
- PostgreSQL 12+ (9.6+ works for local boot; 14+ recommended)
- Redis (optional in development; required for Sidekiq in production)

### Setup

```bash
git clone <repo-url> karigaro && cd karigaro
bundle install
npm install
cp .env.example .env          # fill JWT_SECRET_KEY (Maps key optional for now)
bin/rails db:setup            # create + migrate + seed
bin/dev                       # Rails :3000 (+ Vite HMR if foreman/overmind installed)
```

Open [http://localhost:3000](http://localhost:3000).

**Admin console:** [http://localhost:3000/admin](http://localhost:3000/admin)

| Email | Password |
|---|---|
| `admin@karigaro.com` | `changeme123` (override with `ADMIN_EMAIL` / `ADMIN_PASSWORD`) |

### Useful commands

```bash
bundle exec rspec             # 27+ backend specs
bundle exec rubocop           # style
bin/vite build                # production frontend assets
bin/rails db:seed             # idempotent seed (Guwahati, services, settings)
```

---

## Architecture

```
app/
  models/           # ActiveRecord domain
  services/         # PORO service objects (CreateBooking, AssignTechnician, …)
  queries/          # Composable query objects
  blueprints/       # Blueprinter JSON serializers
  jobs/             # Active Job (Sidekiq-ready)
  controllers/
    api/v1/         # Versioned REST API
    spa_controller  # Serves the React shell
  frontend/         # Vite + React TypeScript SPA
    components/
    pages/
    hooks/
    services/
    layouts/
```

### Design principles

- **Thin controllers, fat services** — business rules live in `app/services`.
- **No hardcoded city or pricing** — Guwahati is a row; Tatkal fee / cutoff / slots live in `settings`.
- **New services = data** — create a `Service` + `CityService` link (admin UI or seed). No deploy required for catalog changes.
- **Notification channels are pluggable** — SMS / WhatsApp / Email / Push stubs under `Notifications::Channels`.
- **Single deploy** — Vite assets are built into `public/vite` and served by Rails.

---

## Booking modes

| Mode | Schedule | Upfront |
|---|---|---|
| **Tatkal** | ASAP within configured window (default 1–3 hrs) | Configurable fee (default ₹150) |
| **Normal** | Today (before cutoff, default 6 PM IST) or Tomorrow | ₹0 |
| **Contract** | No fixed schedule — admin contacts customer | ₹0 |

Service work itself is always **quoted after inspection**. A booking reserves a technician.

---

## API (v1)

Public

| Method | Path | Notes |
|---|---|---|
| GET | `/api/v1/cities` | Active cities |
| GET | `/api/v1/services?city=guwahati` | Catalog for a city |
| GET | `/api/v1/booking_options` | Fees, slots, dates |
| POST | `/api/v1/bookings` | Create booking (no login) |
| GET | `/api/v1/bookings/:number?phone=` | Lookup (phone required) |

Admin (Bearer JWT)

| Method | Path |
|---|---|
| POST | `/api/v1/auth/login` |
| GET | `/api/v1/auth/me` |
| GET | `/api/v1/admin/dashboard` |
| GET/PATCH | `/api/v1/admin/bookings` (+ assign / status) |
| CRUD-ish | `/api/v1/admin/{customers,services,technicians,cities,settings,reports}` |

Envelope:

```json
{ "data": { }, "meta": { "page": 1, "pages": 1, "count": 10, "per_page": 20 } }
{ "error": { "message": "…", "details": { } } }
```

---

## Environment variables

See `.env.example`.

| Variable | Purpose |
|---|---|
| `JWT_SECRET_KEY` | Signs admin JWTs (falls back to `secret_key_base`) |
| `VITE_GOOGLE_MAPS_API_KEY` | Optional — for future map location picker |
| `REDIS_URL` | Sidekiq / cache |
| `ACTIVE_JOB_ADAPTER` | `sidekiq` to enable Sidekiq |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeded admin credentials |
| `SENTRY_DSN` | Optional error tracking (SDK commented, ready to wire) |

---

## Production deploy

1. Set strong `RAILS_MASTER_KEY`, `JWT_SECRET_KEY`, `DATABASE_URL`, `REDIS_URL` (and `VITE_GOOGLE_MAPS_API_KEY` when map picking is enabled).
2. `RAILS_ENV=production bundle exec rails assets:precompile` (runs Vite via vite_rails).
3. `rails db:migrate db:seed`
4. Run Puma + Sidekiq (`bundle exec sidekiq`).
5. Terminate TLS at the load balancer (`force_ssl` / `assume_ssl` are enabled).

A `Dockerfile` is included for containerised deploys.

---

## Multi-city expansion

1. `POST /api/v1/admin/cities` with name, slug, centre lat/lng, radius.
2. Link services via `city_services`.
3. Hire technicians scoped to that city.
4. The public API and booking form already accept `city_slug` — no code change.

---

## Future-ready seams

Already scaffolded for:

- OTP customer login (`User` role `customer`)
- Live technician GPS (`technicians.current_latitude/longitude`)
- SMS / WhatsApp / Email / Push (`Notifications::Channels::*`)
- Payment gateway (`payments.external_reference` + metadata)
- Sentry, Sidekiq Web UI, additional services (AC, plumber, …)

---

## License

Proprietary — all rights reserved.
