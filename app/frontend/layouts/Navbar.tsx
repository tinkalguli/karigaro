import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Bars3Icon, MoonIcon, SunIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { WrenchScrewdriverIcon } from "@heroicons/react/24/solid";
import { useTheme } from "@/hooks/useTheme";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Card";
import { ContactActions } from "@/components/contact/ContactActions";
import { cn } from "@/lib/utils";
import { SUPPORT_PHONE_DISPLAY, telHref } from "@/lib/contact";

const links = [
  { to: "/#services", label: "Services" },
  { to: "/#how-it-works", label: "How it works" },
  { to: "/#pricing", label: "Pricing" },
  { to: "/#faq", label: "FAQ" },
];

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-slate-200/70 bg-white/80 shadow-soft backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80"
          : "bg-transparent",
      )}
    >
      <Container className="flex h-16 items-center justify-between sm:h-18">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Karigaro home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-soft">
            <WrenchScrewdriverIcon className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Karigaro
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {links.map((link) => (
            <a
              key={link.to}
              href={link.to}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="hidden sm:block">
            <ContactActions layout="icons" />
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
          </button>
          <Link to="/book" className="hidden md:block">
            <Button size="sm">Book Now</Button>
          </Link>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 md:hidden dark:text-slate-200"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
          </button>
        </div>
      </Container>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-slate-950">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {links.map((link) => (
              <a
                key={link.to}
                href={link.to}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                {link.label}
              </a>
            ))}
            <a
              href={telHref()}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-primary-700 dark:text-primary-300"
            >
              Call {SUPPORT_PHONE_DISPLAY}
            </a>
            <div className="mt-2 space-y-2">
              <ContactActions layout="stack" size="md" className="w-full [&>a]:w-full" />
              <NavLink to="/book" onClick={() => setOpen(false)}>
                <Button className="w-full">Book Now</Button>
              </NavLink>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
