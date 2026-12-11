import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";

import { createMandiSchema } from "./mandi.validation.js";

import {
    createMandiService,
    getAllMandisService,
    getMandiByIdService,
    searchMandisService
} from "./mandi.service.js";

export const createMandi = asyncHandler(async (req, res) => {

    const validatedData = createMandiSchema.parse(req.body);

    const mandi = await createMandiService(validatedData);

    res.status(201).json(
        new ApiResponse(201, "Mandi created successfully", mandi)
    );

});

export const getAllMandis = asyncHandler(async (req, res) => {

    const mandis = await getAllMandisService();

    res.status(200).json(
        new ApiResponse(200, "Mandis fetched successfully", mandis)
    );

});

export const getMandiById = asyncHandler(async (req, res) => {

    const mandi = await getMandiByIdService(req.params.id);

    res.status(200).json(
        new ApiResponse(200, "Mandi fetched successfully", mandi)
    );

});

export const searchMandis = asyncHandler(async (req, res) => {

    const mandis = await searchMandisService(req.query);

    res.status(200).json(
        new ApiResponse(200, "Search completed", mandis)
    );

});