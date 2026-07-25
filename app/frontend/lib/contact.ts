/** Public support / lead-capture contact details for Karigaro. */
export const SUPPORT_PHONE_DISPLAY = "+91 93956 42144";
export const SUPPORT_PHONE_E164 = "+919395642144";
export const SUPPORT_PHONE_DIGITS = "919395642144";

export const DEFAULT_WHATSAPP_MESSAGE =
  "Hi Karigaro, I need help with a home service in Guwahati.";

export function telHref(phone: string = SUPPORT_PHONE_E164): string {
  return `tel:${phone}`;
}

export function whatsappHref(
  message: string = DEFAULT_WHATSAPP_MESSAGE,
  phoneDigits: string = SUPPORT_PHONE_DIGITS,
): string {
  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`;
}
