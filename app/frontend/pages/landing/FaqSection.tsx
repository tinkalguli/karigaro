import { useState } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { Section } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

const faqs = [
  {
    q: "Do you charge a fixed price for services?",
    a: "No. A booking reserves a technician. After inspecting the issue on-site, they quote a fair price. You can accept or decline before any paid work begins. The only upfront amount is the optional Tatkal priority fee.",
  },
  {
    q: "What is Tatkal booking?",
    a: "Tatkal is our priority service. You pay a small configurable fee and we aim to have a technician at your door within the configured arrival window (typically 1–3 hours), subject to availability and your location in Guwahati.",
  },
  {
    q: "Can I book for today?",
    a: "Yes — if you book before the daily cutoff (default 6 PM IST). After that, Normal bookings default to the next day. Tatkal remains available based on technician capacity.",
  },
  {
    q: "Which areas of Guwahati do you cover?",
    a: "We currently serve Guwahati and surrounding neighbourhoods within our configured service radius. Expanding to more Assam cities is a configuration change — not a rewrite.",
  },
  {
    q: "What about large projects like house wiring?",
    a: "Choose Contract Work. There’s no fixed schedule — our team reviews the request and contacts you to plan the engagement.",
  },
  {
    q: "Do I need an account to book?",
    a: "No. Share your name, phone and address and you’re done. Customer accounts and OTP login are planned for a later release.",
  },
  {
    q: "Can I just call or WhatsApp instead of booking online?",
    a: "Absolutely. Call or WhatsApp us on +91 93956 42144 anytime — with or without an online booking. We’ll take your details and arrange a technician.",
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-slate-200 dark:border-slate-800">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-4 py-5 text-left"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="font-semibold text-slate-900 dark:text-white">{q}</span>
        <ChevronDownIcon
          className={cn("h-5 w-5 shrink-0 text-slate-400 transition", open && "rotate-180")}
        />
      </button>
      <div
        className={cn(
          "grid transition-all duration-300",
          open ? "grid-rows-[1fr] pb-5 opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <p className="overflow-hidden text-sm leading-relaxed text-slate-600 dark:text-slate-400">{a}</p>
      </div>
    </div>
  );
}

export function FaqSection() {
  return (
    <Section
      id="faq"
      className="bg-white dark:bg-slate-900/40"
      eyebrow="FAQ"
      title="Questions, answered"
      subtitle="Everything you need to know before your first booking."
    >
      <Reveal>
        <div className="mx-auto max-w-3xl">
          {faqs.map((item) => (
            <FaqItem key={item.q} {...item} />
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
