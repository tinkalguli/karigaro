import { StarIcon } from "@heroicons/react/24/solid";
import { Section, Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";

const testimonials = [
  {
    name: "Ananya Baruah",
    area: "Beltola",
    quote:
      "Booked an electrician for a sparking switchboard. Technician arrived the same evening, explained the issue clearly, and fixed it without upselling.",
  },
  {
    name: "Rahul Sharma",
    area: "Zoo Road",
    quote:
      "Our office WiFi kept dropping. Karigaro set up a mesh system in under two hours. Booking on the phone took less than five minutes.",
  },
  {
    name: "Priya Kalita",
    area: "Six Mile",
    quote:
      "Used Tatkal when the main MCB tripped mid-evening. Worth every rupee of the priority fee — lights were back before dinner.",
  },
];

export function TestimonialsSection() {
  return (
    <Section
      eyebrow="Testimonials"
      title="Loved by homes and offices across Guwahati"
      subtitle="A few words from early customers. Real neighbourhoods, real jobs."
    >
      <div className="grid gap-6 md:grid-cols-3">
        {testimonials.map((t, i) => (
          <Reveal key={t.name} delay={i * 0.08}>
            <Card className="h-full">
              <div className="flex gap-0.5 text-accent-400" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <StarIcon key={idx} className="h-4 w-4" />
                ))}
              </div>
              <blockquote className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                “{t.quote}”
              </blockquote>
              <footer className="mt-5">
                <p className="font-semibold text-slate-900 dark:text-white">{t.name}</p>
                <p className="text-xs text-slate-500">{t.area}, Guwahati</p>
              </footer>
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
