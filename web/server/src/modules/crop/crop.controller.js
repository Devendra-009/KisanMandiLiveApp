import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";

import { createCropSchema } from "./crop.validation.js";

import {
    createCropService,
    getAllCropsService,
    getCropByIdService
} from "./crop.service.js";

export const createCrop = asyncHandler(async (req, res) => {

    const validatedData = createCropSchema.parse(req.body);

    const crop = await createCropService(validatedData);

    res.status(201).json(

        new ApiResponse(
            201,
            "Crop created successfully",
            crop
        )

    );

});

export const getAllCrops = asyncHandler(async (req, res) => {

    const crops = await getAllCropsService();

    res.status(200).json(

        new ApiResponse(
            200,
            "Crops fetched successfully",
            crops
        )

    );

});

export const getCropById = asyncHandler(async (req, res) => {

    const crop = await getCropByIdService(req.params.id);

    res.status(200).json(

        new ApiResponse(
            200,
            "Crop fetched successfully",
            crop
        )

    );

});