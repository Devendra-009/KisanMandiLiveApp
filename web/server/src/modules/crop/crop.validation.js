import { z } from "zod";

export const createCropSchema = z.object({

    name: z.string()
        .trim()
        .min(2, "Crop name is required")
        .max(50)

});