import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BoltIcon,
  CheckBadgeIcon,
  ClockIcon,
  MapPinIcon,
  ShieldCheckIcon,
  WifiIcon,
} from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/Button";
import { Container, Badge } from "@/components/ui/Card";
import { ContactActions } from "@/components/contact/ContactActions";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-24 lg:pt-36">
      {/* Soft gradient backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary-100 via-surface to-surface dark:from-primary-950/40 dark:via-slate-950 dark:to-slate-950"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-0 -z-10 h-[420px] w-[420px] rounded-full bg-secondary-200/40 blur-3xl dark:bg-secondary-900/20"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 -z-10 h-[320px] w-[320px] rounded-full bg-accent-200/30 blur-3xl dark:bg-accent-900/20"
      />

      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge tone="primary" className="gap-1.5 px-3 py-1 text-sm">
                <MapPinIcon className="h-3.5 w-3.5" />
                Serving Guwahati, Assam
              </Badge>
            </motion.div>

            <motion.h1
              className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1] dark:text-white"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
            >
              Book Trusted Electricians &amp; WiFi Technicians in Guwahati
            </motion.h1>

            <motion.p
              className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-400"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
            >
              Fast, Reliable &amp; Professional Home Services Across Guwahati. Fair pricing after
              inspection — you only pay for the work that needs to be done.
            </motion.p>

            <motion.div
              className="mt-8 flex flex-wrap items-center gap-3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
            >
              <Link to="/book">
                <Button size="lg">Book Now</Button>
              </Link>
              <ContactActions
                size="lg"
                message="Hi Karigaro, I’d like to book a home service in Guwahati."
              />
            </motion.div>

            <motion.ul
              className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600 dark:text-slate-400"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
            >
              {[
                { icon: ShieldCheckIcon, text: "Vetted technicians" },
                { icon: ClockIcon, text: "Tatkal in 1–3 hrs" },
                { icon: CheckBadgeIcon, text: "Inspection-based pricing" },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2">
                  <Icon className="h-4.5 w-4.5 text-secondary-600" />
                  {text}
                </li>
              ))}
            </motion.ul>
          </div>

          {/* Floating illustration cards */}
          <motion.div
            className="relative mx-auto w-full max-w-md lg:max-w-none"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="relative aspect-square">
              <div className="absolute inset-6 rounded-[2rem] bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-500 opacity-90 shadow-lifted" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="glass animate-float absolute left-2 top-10 rounded-2xl p-4 shadow-lifted sm:left-6">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-500 text-white">
                      <BoltIcon className="h-6 w-6" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-slate-500">Tatkal Booking</p>
                      <p className="font-semibold text-slate-900 dark:text-white">Arrive in 1–3 hrs</p>
                    </div>
                  </div>
                </div>

                <div className="glass absolute right-2 bottom-16 rounded-2xl p-4 shadow-lifted sm:right-8" style={{ animationDelay: "1.2s" }}>
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary-500 text-white">
                      <WifiIcon className="h-6 w-6" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-slate-500">WiFi &amp; Internet</p>
                      <p className="font-semibold text-slate-900 dark:text-white">Same-day slots</p>
                    </div>
                  </div>
                </div>

                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="rounded-3xl bg-white/95 px-8 py-6 text-center shadow-lifted dark:bg-slate-900/95">
                    <p className="text-sm font-medium text-primary-600">Karigaro Guwahati</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                      Home services,<br />done right.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
