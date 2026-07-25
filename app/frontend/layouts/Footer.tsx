import { Link } from "react-router-dom";
import { WrenchScrewdriverIcon } from "@heroicons/react/24/solid";
import { Container } from "@/components/ui/Card";
import { ContactActions } from "@/components/contact/ContactActions";
import { SUPPORT_PHONE_DISPLAY, telHref, whatsappHref } from "@/lib/contact";

const columns = [
  {
    title: "Services",
    links: [
      { label: "Electrician", to: "/book?service=electrician" },
      { label: "WiFi & Internet", to: "/book?service=wifi-internet-repair" },
      { label: "Contract Work", to: "/book?type=contract" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "How it works", to: "/#how-it-works" },
      { label: "Pricing", to: "/#pricing" },
      { label: "FAQ", to: "/#faq" },
      { label: "Admin", to: "/admin" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <Container className="py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">
                <WrenchScrewdriverIcon className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold text-slate-900 dark:text-white">Karigaro</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Reliable Home Services in Guwahati. Book trusted electricians and WiFi technicians in
              minutes — or call / WhatsApp us anytime.
            </p>
            <ContactActions className="mt-5" size="sm" />
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{col.title}</h3>
              <ul className="mt-3 space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-slate-600 transition hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Contact</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a href={telHref()} className="font-semibold text-primary-700 hover:underline dark:text-primary-300">
                  {SUPPORT_PHONE_DISPLAY}
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-600 dark:hover:text-primary-400"
                >
                  WhatsApp us
                </a>
              </li>
              <li>Guwahati, Assam, India</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-200 pt-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <p>© {new Date().getFullYear()} Karigaro. All rights reserved.</p>
          <p>Currently serving Guwahati, Assam, India</p>
        </div>
      </Container>
    </footer>
  );
}
