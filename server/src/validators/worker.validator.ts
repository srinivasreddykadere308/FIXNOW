import { z } from "zod";

export const createWorkerProfileSchema = z.object({
  experience: z
    .number()
    .int()
    .min(0, "Experience cannot be negative")
    .max(50, "Experience must be 50 years or less"),

  bio: z
    .string()
    .max(1000, "Bio must be less than 1000 characters")
    .optional(),

  serviceIds: z
    .array(z.number().int().positive())
    .min(1, "Select at least one service"),
});

export const updateWorkerProfileSchema =
  createWorkerProfileSchema.partial();