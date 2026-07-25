import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { BoltIcon } from "@heroicons/react/24/solid";
import { publicApi } from "@/services/publicApi";
import { Section, Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { formatCurrency } from "@/lib/utils";
import { ContactActions } from "@/components/contact/ContactActions";

export function PricingSection() {
  const { data } = useQuery({
    queryKey: ["booking-options"],
    queryFn: () => publicApi.bookingOptions(),
  });
  const fee = data?.data.tatkal_fee ?? 150;
  const window = data?.data.tatkal_arrival_window ?? "1–3 hours";

  return (
    <>
      <Section
        id="pricing"
        className="bg-white dark:bg-slate-900/40"
        eyebrow="Pricing"
        title="No fixed prices. Just fair quotes."
        subtitle="A booking reserves a technician. After inspection, you get a clear quote for the work — accept it, or don't. The only upfront amount is the optional Tatkal fee."
      >
        <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2">
          <Reveal>
            <Card className="h-full border-primary-200 dark:border-primary-900">
              <Badge tone="primary">Normal &amp; Contract</Badge>
              <h3 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">₹0 upfront</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Book for today or tomorrow (or request a contract visit). Pay only after inspection
                and quote approval.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                <li>• Same-day slots before 6 PM</li>
                <li>• Next-day slots always available</li>
                <li>• Contract work: we call you back</li>
              </ul>
            </Card>
          </Reveal>
          <Reveal delay={0.08}>
            <Card className="h-full border-accent-200 bg-gradient-to-br from-accent-50 to-white dark:border-accent-900 dark:from-accent-950/40 dark:to-slate-900">
              <Badge tone="accent">Tatkal Priority</Badge>
              <h3 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
                {formatCurrency(fee)} fee
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Priority dispatch. Technician typically arrives within {window}, subject to
                availability and your location.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                <li>• Jump the queue</li>
                <li>• Fee is configurable &amp; transparent</li>
                <li>• Work cost still quoted after inspection</li>
              </ul>
            </Card>
          </Reveal>
        </div>
      </Section>

      <section id="tatkal" className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-accent-500 via-accent-600 to-primary-600 px-6 py-10 text-white shadow-lifted sm:px-10 sm:py-12">
              <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-xl">
                  <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-white/80">
                    <BoltIcon className="h-4 w-4" />
                    Tatkal Highlight
                  </div>
                  <h3 className="mt-2 text-2xl font-bold sm:text-3xl">
                    Need someone now? Book Tatkal.
                  </h3>
                  <p className="mt-2 text-white/85">
                    Priority service with a {formatCurrency(fee)} fee and an expected arrival of{" "}
                    {window}. Perfect for power outages, dead routers and urgent fixes.
                  </p>
                </div>
                <div className="flex flex-col gap-2.5 sm:items-end">
                  <Link to="/book?type=tatkal">
                    <Button
                      size="lg"
                      className="w-full bg-white text-accent-700 hover:bg-white/90 focus-visible:outline-white sm:w-auto"
                    >
                      Book Tatkal
                    </Button>
                  </Link>
                  <ContactActions
                    size="md"
                    className="w-full sm:w-auto [&>a]:flex-1 sm:[&>a]:flex-none"
                    message="Hi Karigaro, I need urgent Tatkal help in Guwahati."
                    callLabel="Call now"
                  />
                </div>
              </div>
              <div
                aria-hidden
                className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
