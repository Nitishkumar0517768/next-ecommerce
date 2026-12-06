import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(10),
  price: z.number().min(0),
  stock: z.number().int().min(0),
  category: z.string().min(1),
  subCategory: z.string().min(1),
  brand: z.string().min(1),
  images: z.array(z.string().url()).min(1),
  variants: z.array(
    z.object({
      name: z.string(),
      value: z.string(),
    })
  ).default([]),
});

export const productQuerySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  subCategory: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sort: z.enum(["newest", "price-asc", "price-desc", "rating"]).default("newest"),
});