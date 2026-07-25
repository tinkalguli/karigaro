import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BoltIcon, WifiIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { publicApi } from "@/services/publicApi";
import { FALLBACK_SERVICES } from "@/lib/fallbackServices";
import { Section, Card, Skeleton, Badge } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { ContactActions } from "@/components/contact/ContactActions";
import type { Service } from "@/types";

const iconMap: Record<string, typeof BoltIcon> = {
  bolt: BoltIcon,
  wifi: WifiIcon,
};

function ServiceCard({
  service,
  index,
  offline,
}: {
  service: Service;
  index: number;
  offline?: boolean;
}) {
  const Icon = iconMap[service.icon || ""] || BoltIcon;
  return (
    <Reveal delay={index * 0.08}>
      <Card hover className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-950 dark:text-primary-400">
            <Icon className="h-6 w-6" aria-hidden />
          </span>
          <Badge tone="secondary">Available</Badge>
        </div>
        <h3 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">{service.name}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {service.description}
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {service.examples.slice(0, 5).map((ex) => (
            <li
              key={ex}
              className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {ex}
            </li>
          ))}
        </ul>
        {offline ? (
          <div className="mt-6">
            <p className="mb-3 text-xs font-medium text-slate-500">
              Online booking is temporarily unavailable — call or WhatsApp us.
            </p>
            <ContactActions
              size="sm"
              message={`Hi Karigaro, I need help with ${service.name} in Guwahati.`}
            />
          </div>
        ) : (
          <Link
            to={`/book?service=${service.slug}`}
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 transition hover:gap-2.5 dark:text-primary-400"
          >
            Book {service.name}
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        )}
      </Card>
    </Reveal>
  );
}

export function ServicesSection() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["services"],
    queryFn: () => publicApi.services(),
    retry: 1,
  });

  const apiServices = data?.data ?? [];
  const offline = isError || (!isLoading && apiServices.length === 0);
  const services = offline ? FALLBACK_SERVICES : apiServices;

  return (
    <Section
      id="services"
      eyebrow="Services"
      title="What we fix today"
      subtitle="Starting with Electrician and WiFi & Internet Repair across Guwahati. More services coming soon — without rewriting a line of code."
    >
      {offline && !isLoading && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          <p className="font-semibold">Online booking is temporarily unavailable.</p>
          <p className="mt-1 text-amber-800/90 dark:text-amber-200/80">
            You can still reach us — call or WhatsApp and we’ll take your booking manually.
          </p>
          <ContactActions
            className="mt-3"
            size="sm"
            message="Hi Karigaro, online booking isn’t loading — I need a service in Guwahati."
          />
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        {isLoading &&
          [0, 1].map((i) => (
            <Card key={i}>
              <Skeleton className="h-12 w-12 rounded-2xl" />
              <Skeleton className="mt-5 h-6 w-1/2" />
              <Skeleton className="mt-3 h-16 w-full" />
            </Card>
          ))}
        {!isLoading &&
          services.map((service, i) => (
            <ServiceCard key={service.id} service={service} index={i} offline={offline} />
          ))}
      </div>
    </Section>
  );
}
