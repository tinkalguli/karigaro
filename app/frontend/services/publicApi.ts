import { getData, postData } from "@/lib/api";
import type { Booking, BookingOptions, City, Service } from "@/types";

export const publicApi = {
  cities: () => getData<City[]>("/cities"),
  services: (city?: string) => getData<Service[]>("/services", city ? { city } : undefined),
  bookingOptions: () => getData<BookingOptions>("/booking_options"),
  createBooking: (payload: FormData | Record<string, unknown>) =>
    postData<Booking>("/bookings", payload),
  lookupBooking: (number: string, phone: string) =>
    getData<Booking>(`/bookings/${number}`, { phone }),
};
