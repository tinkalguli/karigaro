import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { CheckCircleIcon, MapPinIcon, PhoneIcon } from "@heroicons/react/24/solid";
import { publicApi } from "@/services/publicApi";
import { Container, Card, Badge, Skeleton } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ContactLeadStrip } from "@/components/contact/ContactActions";
import { formatCurrency, humanize } from "@/lib/utils";
import { SUPPORT_PHONE_DISPLAY } from "@/lib/contact";

export default function BookingSuccessPage() {
  const { number = "" } = useParams();
  const [params] = useSearchParams();
  const phone = params.get("phone") || "";

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["booking", number, phone],
    queryFn: () => publicApi.lookupBooking(number, phone),
    enabled: !!number && !!phone,
  });

  const booking = data?.data;

  return (
    <div className="bg-surface py-24 dark:bg-slate-950">
      <Container className="max-w-lg">
        {isLoading && (
          <Card>
            <Skeleton className="mx-auto h-16 w-16 rounded-full" />
            <Skeleton className="mx-auto mt-6 h-8 w-2/3" />
            <Skeleton className="mx-auto mt-3 h-4 w-full" />
          </Card>
        )}

        {(isError || (!phone && !isLoading)) && (
          <Card className="text-center">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Booking not found</h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {(error as Error)?.message || "Please check your booking number and phone."}
            </p>
            <Link to="/book" className="mt-6 inline-block">
              <Button>Book again</Button>
            </Link>
          </Card>
        )}

        {booking && (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-secondary-100 text-secondary-600 dark:bg-secondary-950"
              >
                <CheckCircleIcon className="h-10 w-10" />
              </motion.div>
              <h1 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white">
                Booking confirmed!
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Thanks {booking.customer_name}. We’ve received your request and will assign a
                technician shortly.
              </p>

              <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-left dark:bg-slate-800/60">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                      Booking ID
                    </p>
                    <p className="font-mono text-lg font-bold text-primary-700 dark:text-primary-400">
                      {booking.number}
                    </p>
                  </div>
                  <Badge tone="primary">{humanize(booking.status)}</Badge>
                </div>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Service</dt>
                    <dd className="font-medium text-slate-900 dark:text-white">{booking.service?.name}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Type</dt>
                    <dd className="font-medium capitalize text-slate-900 dark:text-white">
                      {booking.booking_type}
                    </dd>
                  </div>
                  {booking.preferred_time_slot && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Schedule</dt>
                      <dd className="text-right font-medium text-slate-900 dark:text-white">
                        {booking.preferred_date} · {booking.preferred_time_slot}
                      </dd>
                    </div>
                  )}
                  {booking.tatkal_fee_amount > 0 && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Tatkal fee</dt>
                      <dd className="font-medium text-accent-700">
                        {formatCurrency(booking.tatkal_fee_amount)}
                      </dd>
                    </div>
                  )}
                </dl>
                {booking.address && (
                  <p className="mt-4 flex items-start gap-2 border-t border-slate-200 pt-3 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-400">
                    <MapPinIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-500" />
                    {booking.address.full_address}
                  </p>
                )}
              </div>

              <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <PhoneIcon className="h-3.5 w-3.5" />
                Save your booking ID — quote it when you call {SUPPORT_PHONE_DISPLAY}.
              </p>

              <ContactLeadStrip
                className="mt-5 text-left"
                title="Need anything else?"
                subtitle="Call or WhatsApp us with your booking ID — we’re happy to help."
                message={`Hi Karigaro, I just booked ${booking.number}. Need a quick update.`}
              />

              <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                <Link to="/">
                  <Button variant="outline">Back to home</Button>
                </Link>
                <Link to="/book">
                  <Button variant="ghost">Book another</Button>
                </Link>
              </div>
            </Card>
          </motion.div>
        )}
      </Container>
    </div>
  );
}
