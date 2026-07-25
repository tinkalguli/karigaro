import {
  UserGroupIcon,
  CurrencyRupeeIcon,
  BoltIcon,
  ChatBubbleLeftRightIcon,
  ShieldCheckIcon,
  MapIcon,
} from "@heroicons/react/24/outline";
import { Section, Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";

const reasons = [
  {
    icon: ShieldCheckIcon,
    title: "Vetted professionals",
    body: "Every technician is screened, skilled and accountable for the job they take.",
  },
  {
    icon: CurrencyRupeeIcon,
    title: "Fair, inspection-based pricing",
    body: "No inflated packages. The technician inspects first, then quotes — you decide.",
  },
  {
    icon: BoltIcon,
    title: "Tatkal when you need it",
    body: "Priority bookings with a transparent fee and a clear arrival window.",
  },
  {
    icon: MapIcon,
    title: "Built for Guwahati",
    body: "Local knowledge of neighbourhoods, landmarks and the city's unique layout.",
  },
  {
    icon: ChatBubbleLeftRightIcon,
    title: "Clear communication",
    body: "Status updates from booking to completion — no guessing where your tech is.",
  },
  {
    icon: UserGroupIcon,
    title: "Contract & commercial ready",
    body: "House wiring, office networks, building maintenance — we handle large projects too.",
  },
];

export function WhyChooseUsSection() {
  return (
    <Section
      eyebrow="Why Karigaro"
      title="Premium service. Local roots."
      subtitle="Designed like a modern product company, delivered by people who know Guwahati."
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {reasons.map((reason, i) => (
          <Reveal key={reason.title} delay={i * 0.05}>
            <Card className="h-full">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-50 text-secondary-700 dark:bg-secondary-950 dark:text-secondary-300">
                <reason.icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-bold text-slate-900 dark:text-white">{reason.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{reason.body}</p>
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
