import {
  ClipboardDocumentCheckIcon,
  CalendarDaysIcon,
  MapPinIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";
import { Section } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";

const steps = [
  {
    icon: ClipboardDocumentCheckIcon,
    title: "Choose a service",
    body: "Pick Electrician or WiFi & Internet Repair — and the kind of job you need help with.",
  },
  {
    icon: CalendarDaysIcon,
    title: "Pick how fast",
    body: "Tatkal for priority arrival, Normal for today/tomorrow, or Contract for larger projects.",
  },
  {
    icon: MapPinIcon,
    title: "Share your location",
    body: "Drop a pin on the map, add a landmark, and describe the issue — photos welcome.",
  },
  {
    icon: CheckCircleIcon,
    title: "We take it from there",
    body: "A vetted technician is assigned. Pricing is quoted after a fair on-site inspection.",
  },
];

export function HowItWorksSection() {
  return (
    <Section
      id="how-it-works"
      className="bg-white dark:bg-slate-900/40"
      eyebrow="How it works"
      title="From tap to technician in four steps"
      subtitle="No apps to install. No surprise pricing. Just a clear booking flow designed for Guwahati homes and offices."
    >
      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <Reveal key={step.title} delay={index * 0.08}>
            <li className="relative rounded-2xl border border-slate-200/80 bg-surface p-6 dark:border-slate-800 dark:bg-slate-950">
              <span className="absolute -top-3 left-6 rounded-full bg-primary-600 px-2.5 py-0.5 text-xs font-bold text-white">
                {index + 1}
              </span>
              <step.icon className="mt-2 h-8 w-8 text-primary-600 dark:text-primary-400" aria-hidden />
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{step.body}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
