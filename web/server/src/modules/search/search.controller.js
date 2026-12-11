import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";

import { searchService } from "./search.service.js";

export const search = asyncHandler(async (req, res) => {
    const result = await searchService(req.query);

    return res.status(200).json(
        new ApiResponse(
            200,
            "Search completed successfully",
            result
        )
    );
});