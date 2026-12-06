import { z } from "zod";

export const createAddressSchema = z.object({
  label: z
    .string()
    .max(50, "Label must be less than 50 characters")
    .optional(),

  addressLine: z
    .string()
    .min(5, "Address must be at least 5 characters")
    .max(250, "Address must be less than 250 characters"),

  city: z
    .string()
    .min(2, "City must be at least 2 characters")
    .max(100, "City must be less than 100 characters"),

  state: z
    .string()
    .min(2, "State must be at least 2 characters")
    .max(100, "State must be less than 100 characters"),

  postalCode: z
    .string()
    .min(4, "Postal code must be at least 4 characters")
    .max(10, "Postal code must be less than 10 characters"),

  latitude: z
    .number()
    .min(-90)
    .max(90)
    .optional(),

  longitude: z
    .number()
    .min(-180)
    .max(180)
    .optional(),
});