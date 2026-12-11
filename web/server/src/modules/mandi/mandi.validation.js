import { z } from "zod";

export const createMandiSchema = z.object({

    name: z.string()
        .trim()
        .min(2, "Mandi name is required")
        .max(100),

    district: z.string()
        .trim()
        .min(2, "District is required"),

    state: z.string()
        .trim()
        .min(2, "State is required")

});