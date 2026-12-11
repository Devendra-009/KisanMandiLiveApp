import { z } from "zod";

export const registerSchema = z.object({
    fullName: z
        .string()
        .min(3, "Full name must be at least 3 characters")
        .max(50),

    phone: z.string().trim().regex(/^\d{10}$/, "Phone number must be 10 digits").optional().or(z.literal("")),

    email: z.string().email().optional().or(z.literal("")),

    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(72, "Password must be at most 72 characters")
        .refine((value) => Buffer.byteLength(value, "utf8") <= 72, "Password must be at most 72 bytes"),

    state: z.string().trim().max(80).optional(),
    district: z.string().trim().max(80).optional(),
    role: z.enum(["farmer", "buyer"]).optional(),
}).refine((data) => data.phone || data.email, { message: "Provide a phone number or email address", path: ["email"] });

export const loginSchema = z.object({
    identifier: z.string().trim().min(3, "Enter your phone number or email address").max(254),
    password: z.string().min(8, "Password must be at least 8 characters").max(128),
});
