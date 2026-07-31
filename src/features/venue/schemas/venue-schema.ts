import { z } from "zod";

export const dayOfWeekEnum = z.enum([
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
]);

export const operatingHourSchema = z.object({
  dayOfWeek: dayOfWeekEnum,
  openTime: z.string().min(1, "Open time is required"),
  closeTime: z.string().min(1, "Close time is required"),
  isClosed: z.boolean().default(false),
});

export const createVenueSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  address: z.string().min(3, "Address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  country: z.string().min(2, "Country is required"),
  pincode: z.string().optional(),
  landmark: z.string().optional(),
  contactEmail: z.string().email("Valid email required").optional().or(z.literal("")),
  contactPhone: z.string().optional().or(z.literal("")),
  hourlyPrice: z.coerce.number().positive("Price must be a positive number"),
  capacity: z.coerce.number().int().positive("Capacity must be a positive integer"),
  latitude: z.coerce.number().min(-90).max(90, "Latitude must be between -90 and 90"),
  longitude: z.coerce.number().min(-180).max(180, "Longitude must be between -180 and 180"),
  categoryIds: z.array(z.string()).min(1, "Select at least one category"),
  amenityIds: z.array(z.string()).default([]),
  rules: z.array(z.string()).default([]),
  images: z.array(z.string()).min(1, "Upload at least one image of your venue").max(10, "Maximum 10 images allowed"),
  operatingHours: z.array(operatingHourSchema).min(7, "7 days operating hours required"),
  status: z.enum(["DRAFT", "PENDING", "PUBLISHED"]).default("PUBLISHED"),
});

export type CreateVenueInput = z.infer<typeof createVenueSchema>;
