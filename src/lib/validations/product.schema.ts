import { z } from "zod";

export const productSlugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const createProductSchema = z.object({
  name: z
    .string()
    .min(2, "Product name must be at least 2 characters.")
    .max(255, "Product name cannot exceed 255 characters."),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters.")
    .max(255, "Slug cannot exceed 255 characters.")
    .regex(
      productSlugRegex,
      "Slug must be lowercase alphanumeric characters separated by single hyphens (e.g., 'dry-ginger-slices')."
    ),
  description: z
    .string()
    .max(2000, "Description cannot exceed 2000 characters.")
    .nullable()
    .optional(),
  category: z
    .string()
    .min(2, "Category must be at least 2 characters.")
    .max(100, "Category cannot exceed 100 characters."),
  sort_order: z.coerce.number().int().min(0).default(0),
  is_published: z.boolean().default(false),
  image_url: z.string().url("Invalid image URL.").nullable().optional(),
  storage_path: z.string().max(500).nullable().optional(),
});

export const updateProductSchema = createProductSchema.extend({
  id: z.string().uuid("Invalid product ID. Must be a valid UUID."),
});

export const archiveProductSchema = z.object({
  productId: z.string().uuid("Invalid product ID. Must be a valid UUID."),
});

export const reorderProductsSchema = z.object({
  mappings: z
    .array(
      z.object({
        id: z.string().uuid("Invalid product ID."),
        sort_order: z.number().int().min(0),
      })
    )
    .min(1, "At least one product mapping is required.")
    .max(100, "Cannot reorder more than 100 products at once."),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ArchiveProductInput = z.infer<typeof archiveProductSchema>;
export type ReorderProductsInput = z.infer<typeof reorderProductsSchema>;
