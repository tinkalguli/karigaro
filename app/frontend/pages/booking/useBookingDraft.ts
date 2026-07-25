import { useEffect } from "react";
import type { UseFormWatch } from "react-hook-form";
import type { BookingFormValues } from "./schema";
import { DRAFT_STORAGE_KEY } from "./schema";

/** Persist booking form values to localStorage (debounced) so a refresh doesn't lose work. */
export function useBookingDraft(
  watch: UseFormWatch<BookingFormValues>,
  enabled = true,
) {
  useEffect(() => {
    if (!enabled) return;
    const subscription = watch((values) => {
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ ...values, savedAt: Date.now() }));
      } catch {
        /* quota / private mode — ignore */
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, enabled]);
}

export function loadBookingDraft(): Partial<BookingFormValues> | null {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BookingFormValues> & { savedAt?: number };
    // Discard drafts older than 7 days.
    if (parsed.savedAt && Date.now() - parsed.savedAt > 7 * 24 * 60 * 60 * 1000) {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      return null;
    }
    delete parsed.savedAt;
    return parsed;
  } catch {
    return null;
  }
}

export function clearBookingDraft() {
  localStorage.removeItem(DRAFT_STORAGE_KEY);
}
