import { PhoneIcon } from "@heroicons/react/24/solid";
import { cn } from "@/lib/utils";
import {
  DEFAULT_WHATSAPP_MESSAGE,
  SUPPORT_PHONE_DISPLAY,
  telHref,
  whatsappHref,
} from "@/lib/contact";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

type Size = "sm" | "md" | "lg";
type Layout = "row" | "stack" | "icons";

interface ContactActionsProps {
  /** Prefill WhatsApp chat text */
  message?: string;
  size?: Size;
  layout?: Layout;
  /** Show the phone number under / beside labels */
  showNumber?: boolean;
  className?: string;
  callLabel?: string;
  whatsappLabel?: string;
}

const sizeClasses: Record<Size, { btn: string; icon: string; text: string }> = {
  sm: { btn: "h-10 px-3.5 text-sm gap-1.5", icon: "h-4 w-4", text: "text-sm" },
  md: { btn: "h-11 px-5 text-sm gap-2", icon: "h-5 w-5", text: "text-sm" },
  lg: { btn: "h-12 px-6 text-base gap-2", icon: "h-5 w-5", text: "text-base" },
};

/**
 * Lead-capture Call + WhatsApp actions.
 * Use anywhere a visitor might prefer talking over filling a form.
 */
export function ContactActions({
  message = DEFAULT_WHATSAPP_MESSAGE,
  size = "md",
  layout = "row",
  showNumber = false,
  className,
  callLabel = "Call",
  whatsappLabel = "WhatsApp",
}: ContactActionsProps) {
  const s = sizeClasses[size];
  const call = telHref();
  const wa = whatsappHref(message);

  if (layout === "icons") {
    return (
      <div className={cn("inline-flex items-center gap-2", className)}>
        <a
          href={call}
          aria-label={`Call ${SUPPORT_PHONE_DISPLAY}`}
          title={`Call ${SUPPORT_PHONE_DISPLAY}`}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-600 text-white shadow-soft transition hover:bg-primary-700"
        >
          <PhoneIcon className="h-5 w-5" />
        </a>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          title="Chat on WhatsApp"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white shadow-soft transition hover:bg-[#1ebe57]"
        >
          <WhatsAppIcon className="h-5 w-5" />
        </a>
      </div>
    );
  }

  return (
    <div
      className={cn(
        layout === "stack" ? "flex flex-col gap-2" : "flex flex-wrap items-center gap-2.5",
        className,
      )}
    >
      <a
        href={call}
        className={cn(
          "inline-flex items-center justify-center rounded-full font-semibold transition active:scale-[0.98]",
          "bg-primary-600 text-white shadow-soft hover:bg-primary-700",
          s.btn,
        )}
      >
        <PhoneIcon className={s.icon} />
        <span>{callLabel}</span>
        {showNumber && <span className="hidden font-medium opacity-90 sm:inline">· {SUPPORT_PHONE_DISPLAY}</span>}
      </a>
      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "inline-flex items-center justify-center rounded-full font-semibold transition active:scale-[0.98]",
          "bg-[#25D366] text-white shadow-soft hover:bg-[#1ebe57]",
          s.btn,
        )}
      >
        <WhatsAppIcon className={s.icon} />
        <span>{whatsappLabel}</span>
      </a>
    </div>
  );
}

/** Compact lead strip used on booking / success pages. */
export function ContactLeadStrip({
  title = "Prefer to talk?",
  subtitle = "Call or WhatsApp us — book with or without the form.",
  message,
  className,
}: {
  title?: string;
  subtitle?: string;
  message?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-primary-200/70 bg-primary-50/80 p-4 dark:border-primary-900 dark:bg-primary-950/40 sm:flex sm:items-center sm:justify-between sm:gap-4",
        className,
      )}
    >
      <div className="mb-3 sm:mb-0">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">{title}</p>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{subtitle}</p>
        <a
          href={telHref()}
          className="mt-1 inline-block text-sm font-semibold text-primary-700 hover:underline dark:text-primary-300"
        >
          {SUPPORT_PHONE_DISPLAY}
        </a>
      </div>
      <ContactActions size="sm" message={message} />
    </div>
  );
}
