import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import { getAIStatus, getCropInsights, predictCrop } from "./ai.service.js";

export const status = asyncHandler(async (_req, res) => {
  res.status(200).json(new ApiResponse(200, "AI status", await getAIStatus()));
});

export const cropInsights = asyncHandler(async (req, res) => {
  res.status(200).json(
    new ApiResponse(200, "Crop insights generated", await getCropInsights(req.params.cropId))
  );
});

export const predict = asyncHandler(async (req, res) => {
  res.status(201).json(
    new ApiResponse(
      201,
      "Crop prediction generated",
      await predictCrop({ file: req.file, cropHint: req.body.cropHint })
    )
  );
});
