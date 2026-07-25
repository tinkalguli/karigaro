import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  BoltIcon,
  WifiIcon,
  ClockIcon,
  CalendarDaysIcon,
  BuildingOffice2Icon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";
import { publicApi } from "@/services/publicApi";
import { ApiError } from "@/lib/api";
import { FALLBACK_SERVICES } from "@/lib/fallbackServices";
import { formatCurrency, cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Container, Card, Badge, Skeleton } from "@/components/ui/Card";
import { ContactLeadStrip } from "@/components/contact/ContactActions";
import { bookingSchema, type BookingFormValues } from "./schema";
import { useBookingDraft, loadBookingDraft, clearBookingDraft } from "./useBookingDraft";
import type { BookingType, Service } from "@/types";

const STEPS = ["Service", "Type", "Details", "Confirm"] as const;

const typeMeta: Record<
  BookingType,
  { title: string; blurb: string; icon: typeof BoltIcon; tone: "accent" | "primary" | "secondary" }
> = {
  tatkal: {
    title: "Tatkal",
    blurb: "Priority service — technician arrives ASAP",
    icon: ClockIcon,
    tone: "accent",
  },
  normal: {
    title: "Normal",
    blurb: "Book for today or tomorrow",
    icon: CalendarDaysIcon,
    tone: "primary",
  },
  contract: {
    title: "Contract",
    blurb: "Large projects — we call you back",
    icon: BuildingOffice2Icon,
    tone: "secondary",
  },
};

const serviceIcons: Record<string, typeof BoltIcon> = { bolt: BoltIcon, wifi: WifiIcon };

function Stepper({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-2" aria-label="Booking progress">
      {STEPS.map((label, i) => {
        const done = i < step;
        const current = i === step;
        return (
          <li key={label} className="flex flex-1 items-center gap-2">
            <div
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition",
                done && "bg-secondary-500 text-white",
                current && "bg-primary-600 text-white ring-4 ring-primary-100 dark:ring-primary-950",
                !done && !current && "bg-slate-200 text-slate-500 dark:bg-slate-800",
              )}
              aria-current={current ? "step" : undefined}
            >
              {done ? <CheckIcon className="h-4 w-4" /> : i + 1}
            </div>
            <span
              className={cn(
                "hidden text-xs font-medium sm:inline",
                current ? "text-slate-900 dark:text-white" : "text-slate-500",
              )}
            >
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <div className={cn("h-px flex-1", done ? "bg-secondary-400" : "bg-slate-200 dark:bg-slate-800")} />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function BookPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const draft = useMemo(() => loadBookingDraft(), []);
  const servicesQuery = useQuery({
    queryKey: ["services"],
    queryFn: () => publicApi.services(),
    retry: 1,
  });
  const optionsQuery = useQuery({
    queryKey: ["booking-options"],
    queryFn: () => publicApi.bookingOptions(),
    retry: 1,
  });

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      service_slug: searchParams.get("service") || draft?.service_slug || "",
      booking_type: (searchParams.get("type") as BookingType) || draft?.booking_type || undefined,
      full_name: draft?.full_name || "",
      phone: draft?.phone || "",
      whatsapp_number: draft?.whatsapp_number || "",
      email: draft?.email || "",
      full_address: draft?.full_address || "",
      landmark: draft?.landmark || "",
      apartment_floor: draft?.apartment_floor || "",
      description: draft?.description || "",
      preferred_date: draft?.preferred_date || "",
      preferred_time_slot: draft?.preferred_time_slot || "",
    },
    mode: "onBlur",
  });

  const { register, watch, setValue, trigger, handleSubmit, formState } = form;
  useBookingDraft(watch);

  const values = watch();
  const apiServices = servicesQuery.data?.data ?? [];
  const servicesOffline =
    servicesQuery.isError || (!servicesQuery.isLoading && apiServices.length === 0);
  const services = servicesOffline ? FALLBACK_SERVICES : apiServices;
  const options = optionsQuery.data?.data;
  const selectedService = services.find((s) => s.slug === values.service_slug);

  const mutation = useMutation({
    mutationFn: async (data: BookingFormValues) => {
      const payload = {
        city_slug: "guwahati",
        customer: {
          full_name: data.full_name,
          phone: data.phone,
          whatsapp_number: data.whatsapp_number || undefined,
          email: data.email || undefined,
        },
        booking: {
          service_slug: data.service_slug,
          booking_type: data.booking_type,
          preferred_date: data.preferred_date || undefined,
          preferred_time_slot: data.preferred_time_slot || undefined,
          description: data.description,
        },
        address: {
          full_address: data.full_address,
          landmark: data.landmark || undefined,
          apartment_floor: data.apartment_floor || undefined,
        },
      };
      return publicApi.createBooking(payload);
    },
    onSuccess: (res) => {
      clearBookingDraft();
      navigate(`/bookings/${res.data.number}?phone=${encodeURIComponent(values.phone)}`);
    },
    onError: (err: unknown) => {
      setSubmitError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    },
  });

  const next = async () => {
    setSubmitError(null);
    const fieldsByStep: (keyof BookingFormValues)[][] = [
      ["service_slug"],
      ["booking_type", "preferred_date", "preferred_time_slot"],
      [
        "full_name",
        "phone",
        "whatsapp_number",
        "email",
        "full_address",
        "landmark",
        "apartment_floor",
        "description",
      ],
      [],
    ];
    const ok = await trigger(fieldsByStep[step]);
    if (ok) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const back = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="bg-surface pb-20 pt-24 dark:bg-slate-950">
      <Container className="max-w-3xl">
        <div className="mb-8">
          <Badge tone="primary">Guwahati</Badge>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Book a service
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Takes about 2 minutes — or just call / WhatsApp us and we’ll take it from there.
          </p>
          <ContactLeadStrip
            className="mt-5"
            message="Hi Karigaro, I’d like to book a service in Guwahati."
          />
          {servicesOffline && !servicesQuery.isLoading && (
            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              <p className="font-semibold">Online booking is temporarily unavailable.</p>
              <p className="mt-1">
                Please call or WhatsApp us with the service you need — we’ll create the booking for you.
              </p>
            </div>
          )}
        </div>

        {servicesOffline && !servicesQuery.isLoading ? (
          <Card>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Our services</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Tell us which one you need when you call or message.
            </p>
            <ul className="mt-6 space-y-4">
              {FALLBACK_SERVICES.map((service) => (
                <li
                  key={service.slug}
                  className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"
                >
                  <p className="font-bold text-slate-900 dark:text-white">{service.name}</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{service.description}</p>
                  <p className="mt-2 text-xs text-slate-500">{service.examples.slice(0, 5).join(" · ")}</p>
                </li>
              ))}
            </ul>
            <ContactLeadStrip
              className="mt-6"
              title="Book by phone or WhatsApp"
              subtitle="We’ll take your details and assign a technician."
              message="Hi Karigaro, online booking isn’t working — I need a technician in Guwahati."
            />
          </Card>
        ) : (
          <>
        <Card className="mb-6 !p-4 sm:!p-5">
          <Stepper step={step} />
        </Card>

        <form
          onSubmit={handleSubmit((data) => mutation.mutate(data))}
          noValidate
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25 }}
            >
              <Card>
                {step === 0 && (
                  <ServiceStep
                    services={services}
                    loading={servicesQuery.isLoading}
                    selected={values.service_slug}
                    onSelect={(slug) => setValue("service_slug", slug, { shouldValidate: true })}
                    error={formState.errors.service_slug?.message}
                  />
                )}

                {step === 1 && (
                  <TypeStep
                    selected={values.booking_type}
                    onSelect={(type) => {
                      setValue("booking_type", type, { shouldValidate: true });
                      if (type !== "normal") {
                        setValue("preferred_date", "");
                        setValue("preferred_time_slot", "");
                      }
                    }}
                    options={options}
                    preferredDate={values.preferred_date || ""}
                    preferredSlot={values.preferred_time_slot || ""}
                    onDate={(d) => {
                      setValue("preferred_date", d, { shouldValidate: true });
                      setValue("preferred_time_slot", "");
                    }}
                    onSlot={(s) => setValue("preferred_time_slot", s, { shouldValidate: true })}
                    errors={formState.errors}
                  />
                )}

                {step === 2 && (
                  <div className="space-y-5">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Your details</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input label="Full name" required error={formState.errors.full_name?.message} {...register("full_name")} />
                      <Input label="Phone number" required inputMode="numeric" maxLength={10} error={formState.errors.phone?.message} {...register("phone")} />
                      <Input label="WhatsApp number" hint="Optional — if different from phone" inputMode="numeric" maxLength={10} error={formState.errors.whatsapp_number?.message} {...register("whatsapp_number")} />
                      <Input label="Email" type="email" hint="Optional" error={formState.errors.email?.message} {...register("email")} />
                    </div>

                    <Textarea
                      label="Complete address"
                      required
                      hint="House/flat no., street, area, locality — so the technician can find you."
                      error={formState.errors.full_address?.message}
                      {...register("full_address")}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input label="Nearby landmark" hint="Optional" {...register("landmark")} />
                      <Input label="Apartment / Floor" hint="Optional" {...register("apartment_floor")} />
                    </div>
                    <Textarea
                      label="Describe the issue"
                      required
                      hint="What needs fixing? Any details help the technician prepare."
                      error={formState.errors.description?.message}
                      {...register("description")}
                    />
                  </div>
                )}

                {step === 3 && (
                  <ConfirmStep
                    values={values}
                    service={selectedService}
                    tatkalFee={options?.tatkal_fee ?? 150}
                    arrivalWindow={options?.tatkal_arrival_window ?? "1–3 hours"}
                  />
                )}
              </Card>
            </motion.div>
          </AnimatePresence>

          {submitError && (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-950 dark:text-red-300">
              {submitError}
            </p>
          )}

          <div className="mt-6 flex items-center justify-between gap-3">
            {step > 0 ? (
              <Button type="button" variant="ghost" onClick={back}>
                <ChevronLeftIcon className="h-4 w-4" /> Back
              </Button>
            ) : (
              <Link to="/">
                <Button type="button" variant="ghost">Cancel</Button>
              </Link>
            )}

            {step < STEPS.length - 1 ? (
              <Button type="button" onClick={next}>
                Continue <ChevronRightIcon className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" loading={mutation.isPending} size="lg">
                Confirm booking
              </Button>
            )}
          </div>
        </form>
          </>
        )}
      </Container>
    </div>
  );
}

function ServiceStep({
  services,
  loading,
  selected,
  onSelect,
  error,
}: {
  services: Service[];
  loading: boolean;
  selected: string;
  onSelect: (slug: string) => void;
  error?: string;
}) {
  return (
    <div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">Choose a service</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">What do you need help with?</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Services">
        {loading && [0, 1].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        {services.map((service) => {
          const Icon = serviceIcons[service.icon || ""] || BoltIcon;
          const active = selected === service.slug;
          return (
            <button
              key={service.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelect(service.slug)}
              className={cn(
                "rounded-2xl border p-5 text-left transition",
                active
                  ? "border-primary-500 bg-primary-50 ring-2 ring-primary-200 dark:bg-primary-950/40 dark:ring-primary-900"
                  : "border-slate-200 hover:border-primary-300 dark:border-slate-700",
              )}
            >
              <Icon className="h-7 w-7 text-primary-600" />
              <p className="mt-3 font-bold text-slate-900 dark:text-white">{service.name}</p>
              <p className="mt-1 line-clamp-2 text-xs text-slate-500">{service.description}</p>
            </button>
          );
        })}
      </div>
      {error && <p role="alert" className="mt-3 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

function TypeStep({
  selected,
  onSelect,
  options,
  preferredDate,
  preferredSlot,
  onDate,
  onSlot,
  errors,
}: {
  selected?: BookingType;
  onSelect: (t: BookingType) => void;
  options?: { tatkal_fee: number; tatkal_arrival_window: string; available_dates: { date: string; label: string; slots: string[] }[] };
  preferredDate: string;
  preferredSlot: string;
  onDate: (d: string) => void;
  onSlot: (s: string) => void;
  errors: { booking_type?: { message?: string }; preferred_date?: { message?: string }; preferred_time_slot?: { message?: string } };
}) {
  const dateOption = options?.available_dates.find((d) => d.date === preferredDate);

  return (
    <div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">How would you like to book?</h2>
      <div className="mt-6 grid gap-3" role="radiogroup" aria-label="Booking type">
        {(Object.keys(typeMeta) as BookingType[]).map((type) => {
          const meta = typeMeta[type];
          const active = selected === type;
          return (
            <button
              key={type}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelect(type)}
              className={cn(
                "flex items-start gap-4 rounded-2xl border p-4 text-left transition",
                active
                  ? "border-primary-500 bg-primary-50 ring-2 ring-primary-200 dark:bg-primary-950/40"
                  : "border-slate-200 hover:border-primary-300 dark:border-slate-700",
              )}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm dark:bg-slate-900">
                <meta.icon className="h-5 w-5 text-primary-600" />
              </span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-slate-900 dark:text-white">{meta.title}</p>
                  {type === "tatkal" && options && (
                    <Badge tone="accent">{formatCurrency(options.tatkal_fee)} fee</Badge>
                  )}
                </div>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                  {type === "tatkal" && options
                    ? `Arrive within ${options.tatkal_arrival_window}`
                    : meta.blurb}
                </p>
              </div>
            </button>
          );
        })}
      </div>
      {errors.booking_type && (
        <p role="alert" className="mt-3 text-xs font-medium text-red-600">{errors.booking_type.message}</p>
      )}

      {selected === "normal" && options && (
        <div className="mt-6 space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
          <div>
            <p className="mb-2 text-sm font-medium">Preferred date</p>
            <div className="flex flex-wrap gap-2">
              {options.available_dates.map((d) => (
                <button
                  key={d.date}
                  type="button"
                  onClick={() => onDate(d.date)}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-semibold transition",
                    preferredDate === d.date
                      ? "bg-primary-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-white",
                  )}
                >
                  {d.label}
                </button>
              ))}
            </div>
            {errors.preferred_date && (
              <p role="alert" className="mt-2 text-xs font-medium text-red-600">{errors.preferred_date.message}</p>
            )}
          </div>
          {dateOption && (
            <div>
              <p className="mb-2 text-sm font-medium">Preferred time</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {dateOption.slots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => onSlot(slot)}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-sm font-medium transition",
                      preferredSlot === slot
                        ? "border-primary-500 bg-primary-50 text-primary-800 dark:border-primary-500 dark:bg-primary-950 dark:text-primary-200"
                        : "border-slate-200 text-slate-700 hover:border-primary-300 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800",
                    )}
                  >
                    {slot}
                  </button>
                ))}
              </div>
              {errors.preferred_time_slot && (
                <p role="alert" className="mt-2 text-xs font-medium text-red-600">
                  {errors.preferred_time_slot.message}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {selected === "contract" && (
        <p className="mt-4 rounded-xl bg-secondary-50 px-4 py-3 text-sm text-secondary-800 dark:bg-secondary-950 dark:text-secondary-200">
          Contract requests have no fixed schedule. Our team will contact you to discuss scope and timing.
        </p>
      )}
    </div>
  );
}

function ConfirmStep({
  values,
  service,
  tatkalFee,
  arrivalWindow,
}: {
  values: BookingFormValues;
  service?: Service;
  tatkalFee: number;
  arrivalWindow: string;
}) {
  const rows = [
    ["Service", service?.name || values.service_slug],
    ["Booking type", values.booking_type],
    values.booking_type === "normal" && ["Schedule", `${values.preferred_date} · ${values.preferred_time_slot}`],
    values.booking_type === "tatkal" && ["Arrival", `Within ${arrivalWindow}`],
    ["Name", values.full_name],
    ["Phone", values.phone],
    ["Address", values.full_address],
    values.landmark && ["Landmark", values.landmark],
    values.apartment_floor && ["Apartment / Floor", values.apartment_floor],
    ["Issue", values.description],
  ].filter(Boolean) as [string, string][];

  return (
    <div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">Confirm your booking</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Double-check the details. Pricing for the work is quoted after inspection.
      </p>
      <dl className="mt-6 divide-y divide-slate-100 dark:divide-slate-800">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-6">
            <dt className="w-32 shrink-0 text-sm font-medium text-slate-500">{label}</dt>
            <dd className="text-sm font-medium capitalize text-slate-900 dark:text-white">{value}</dd>
          </div>
        ))}
      </dl>
      {values.booking_type === "tatkal" && (
        <div className="mt-4 rounded-xl border border-accent-200 bg-accent-50 px-4 py-3 text-sm text-accent-900 dark:border-accent-900 dark:bg-accent-950 dark:text-accent-200">
          Upfront Tatkal fee: <strong>{formatCurrency(tatkalFee)}</strong>. Work cost is separate and quoted after inspection.
        </div>
      )}
      {values.booking_type !== "tatkal" && (
        <div className="mt-4 rounded-xl border border-secondary-200 bg-secondary-50 px-4 py-3 text-sm text-secondary-900 dark:border-secondary-900 dark:bg-secondary-950 dark:text-secondary-200">
          No upfront charge. The technician will inspect and quote before any paid work begins.
        </div>
      )}
    </div>
  );
}
