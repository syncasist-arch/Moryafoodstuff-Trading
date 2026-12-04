import { z } from "zod";

export const allowedQuotationUnits = [
  "MT",
  "kg",
  "cartons",
  "bags",
  "other",
] as const;

export const quotationItemSchema = z.object({
  product_id: z.string().uuid("Please select a valid commodity from the catalogue."),
  quantity: z
    .number({ invalid_type_error: "Quantity must be a valid number." })
    .positive("Quantity must be greater than 0.")
    .max(1000000, "Maximum allowable quantity is 1,000,000 units per line item."),
  unit: z.enum(allowedQuotationUnits, {
    errorMap: () => ({ message: "Please select a supported trade unit." }),
  }),
  product_specific_requirements: z
    .string()
    .max(1000, "Requirements must not exceed 1000 characters.")
    .optional()
    .or(z.literal("")),
  packaging_requirements: z
    .string()
    .max(1000, "Packaging requirements must not exceed 1000 characters.")
    .optional()
    .or(z.literal("")),
});

export const quotationFormSchema = z.object({
  company_name: z
    .string()
    .trim()
    .min(2, "Company name must be at least 2 characters.")
    .max(255, "Company name must not exceed 255 characters."),
  contact_person: z
    .string()
    .trim()
    .min(2, "Contact person name must be at least 2 characters.")
    .max(255, "Contact person name must not exceed 255 characters."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please provide a valid corporate email address.")
    .max(255, "Email address must not exceed 255 characters."),
  phone: z
    .string()
    .trim()
    .max(50, "Phone number must not exceed 50 characters.")
    .optional()
    .or(z.literal("")),
  country: z
    .string()
    .trim()
    .min(2, "Country name must be at least 2 characters.")
    .max(100, "Country name must not exceed 100 characters."),
  general_notes: z
    .string()
    .trim()
    .max(2000, "General notes must not exceed 2000 characters.")
    .optional()
    .or(z.literal("")),
  items: z
    .array(quotationItemSchema)
    .min(1, "At least one commodity line item is required to submit a quotation request.")
    .max(25, "Maximum allowable line items per quotation is 25."),
  // Anti-Spam Honeypot field (Must remain blank for legitimate human users)
  mft_business_fax: z.string().optional(),
});

export type QuotationItemInput = z.infer<typeof quotationItemSchema>;
export type QuotationFormInput = z.infer<typeof quotationFormSchema>;
