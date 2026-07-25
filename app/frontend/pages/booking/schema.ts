import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");

export const bookingSchema = z
  .object({
    service_slug: z.string().min(1, "Please choose a service"),
    booking_type: z.enum(["tatkal", "normal", "contract"], {
      required_error: "Please choose a booking type",
    }),
    full_name: z.string().trim().min(2, "Name is required").max(100),
    phone: phoneSchema,
    whatsapp_number: z
      .string()
      .trim()
      .optional()
      .or(z.literal(""))
      .refine((v) => !v || /^[6-9]\d{9}$/.test(v), "Enter a valid WhatsApp number"),
    email: z
      .string()
      .trim()
      .email("Enter a valid email")
      .optional()
      .or(z.literal("")),
    full_address: z.string().trim().min(8, "Please enter a complete address").max(500),
    landmark: z.string().trim().max(120).optional().or(z.literal("")),
    apartment_floor: z.string().trim().max(60).optional().or(z.literal("")),
    formatted_address: z.string().optional().or(z.literal("")),
    latitude: z.number({ required_error: "Please set your location on the map" }).nullable(),
    longitude: z.number().nullable(),
    description: z
      .string()
      .trim()
      .min(10, "Please describe the issue in at least 10 characters")
      .max(2000),
    preferred_date: z.string().optional().or(z.literal("")),
    preferred_time_slot: z.string().optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.booking_type === "normal") {
      if (!data.preferred_date) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Choose a preferred date", path: ["preferred_date"] });
      }
      if (!data.preferred_time_slot) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Choose a time slot",
          path: ["preferred_time_slot"],
        });
      }
    }
    if (data.latitude == null || data.longitude == null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please pin your location on the map",
        path: ["latitude"],
      });
    }
  });

export type BookingFormValues = z.infer<typeof bookingSchema>;

export const DRAFT_STORAGE_KEY = "fixmate:booking_draft";
