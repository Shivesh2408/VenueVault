import { z } from "zod";

export const createBookingSchema = z
  .object({
    venueId: z.string().min(1, "Venue ID is required"),
    bookingDate: z.string().min(1, "Booking date is required"),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    guestCount: z.coerce.number().int().positive("Guest count must be at least 1"),
    contactPhone: z.string().min(5, "Contact phone is required"),
    specialRequest: z.string().optional(),
  })
  .refine(
    (data) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selected = new Date(data.bookingDate);
      return selected >= today;
    },
    {
      message: "Booking date cannot be in the past",
      path: ["bookingDate"],
    }
  )
  .refine(
    (data) => {
      return data.endTime > data.startTime;
    },
    {
      message: "End time must be after start time",
      path: ["endTime"],
    }
  );

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
