import { z } from "zod";

export const createPostSchema = z.object({

    crop: z.string().min(1, "Crop is required"),

    mandi: z.string().min(1, "Mandi is required"),

    price: z.coerce.number({
            invalid_type_error: "Price must be a number"
        })
        .positive(),

    quantity: z.coerce.number().positive().optional(),

    quality: z.enum(["A", "B", "C"]),

    description: z.string().optional()

});
export const updatePostSchema = createPostSchema.partial();