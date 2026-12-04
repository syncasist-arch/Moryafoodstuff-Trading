import { z } from "zod";

export const contactFormSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(255, "Full name must not exceed 255 characters."),
  company_name: z
    .string()
    .trim()
    .max(255, "Company name must not exceed 255 characters.")
    .optional()
    .or(z.literal("")),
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
  subject: z
    .string()
    .trim()
    .min(2, "Subject must be at least 2 characters.")
    .max(255, "Subject must not exceed 255 characters."),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(3000, "Message must not exceed 3000 characters."),
  // Anti-Spam Honeypot field
  mft_business_fax: z.string().optional(),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;
