import { z } from "zod";

export const loginSchema = z.object({
    identifier: z.string().trim().min(3, "Enter your phone number or email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
});
