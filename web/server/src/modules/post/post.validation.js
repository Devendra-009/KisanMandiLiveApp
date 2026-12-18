import { z } from "zod";

export const createPostSchema = z.object({

    crop: z.string().trim().regex(/^[a-f0-9]{24}$/i).optional(),

    mandi: z.string().trim().regex(/^[a-f0-9]{24}$/i),

    price: z.coerce.number({
            invalid_type_error: "Price must be a number"
        })
        .positive(),

    quantity: z.coerce.number().positive().optional(),

    quality: z.enum(["A", "B", "C"]),

    description: z.string().trim().max(4000).optional()

});
export const updatePostSchema = createPostSchema.partial();