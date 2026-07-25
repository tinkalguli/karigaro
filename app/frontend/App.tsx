import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { ThemeProvider } from "@/hooks/useTheme";
import { PublicShell } from "@/layouts/PublicShell";

const LandingPage = lazy(() => import("@/pages/landing/LandingPage"));
const BookPage = lazy(() => import("@/pages/booking/BookPage"));
const BookingSuccessPage = lazy(() => import("@/pages/booking/BookingSuccessPage"));
const AdminLoginPage = lazy(() => import("@/pages/admin/AdminLoginPage"));
const AdminShell = lazy(() => import("@/layouts/AdminShell"));
const AdminDashboardPage = lazy(() => import("@/pages/admin/AdminDashboardPage"));
const AdminBookingsPage = lazy(() => import("@/pages/admin/AdminBookingsPage"));
const AdminBookingDetailPage = lazy(() => import("@/pages/admin/AdminBookingDetailPage"));
const AdminCustomersPage = lazy(() => import("@/pages/admin/AdminCustomersPage"));
const AdminServicesPage = lazy(() => import("@/pages/admin/AdminServicesPage"));
const AdminTechniciansPage = lazy(() => import("@/pages/admin/AdminTechniciansPage"));
const AdminSettingsPage = lazy(() => import("@/pages/admin/AdminSettingsPage"));
const AdminReportsPage = lazy(() => import("@/pages/admin/AdminReportsPage"));

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-200 border-t-primary-600" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route element={<PublicShell />}>
                <Route index element={<LandingPage />} />
                <Route path="book" element={<BookPage />} />
                <Route path="bookings/:number" element={<BookingSuccessPage />} />
              </Route>

              <Route path="admin/login" element={<AdminLoginPage />} />
              <Route path="admin" element={<AdminShell />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="bookings" element={<AdminBookingsPage />} />
                <Route path="bookings/:id" element={<AdminBookingDetailPage />} />
                <Route path="customers" element={<AdminCustomersPage />} />
                <Route path="services" element={<AdminServicesPage />} />
                <Route path="technicians" element={<AdminTechniciansPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
