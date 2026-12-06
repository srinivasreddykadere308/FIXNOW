import { z } from "zod";

export const createRepairRequestSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(150, "Title must be less than 150 characters"),

  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must be less than 2000 characters"),

  addressId: z
    .number()
    .int("Address ID must be an integer")
    .positive("Address ID must be positive"),

  categoryId: z
    .number()
    .int("Category ID must be an integer")
    .positive("Category ID must be positive")
    .optional(),
});