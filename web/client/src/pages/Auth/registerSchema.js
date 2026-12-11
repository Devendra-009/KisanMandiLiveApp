import { z } from "zod";

export const registerSchema = z.object({
    fullName: z
        .string()
        .min(3, "Full name must be at least 3 characters"),

    phone: z.string().trim().regex(/^\d{10}$/, "Phone number must be 10 digits").optional().or(z.literal("")),

    email: z
        .string()
        .email("Invalid email")
        .optional()
        .or(z.literal("")),

    password: z.string().min(8, "Password must be at least 8 characters")
        .refine((value) => new TextEncoder().encode(value).length <= 72, "Password must be at most 72 bytes"),

    role: z.enum(["farmer", "buyer"]),
}).refine((data) => data.phone || data.email, { message: "Provide a phone number or email address", path: ["email"] });
