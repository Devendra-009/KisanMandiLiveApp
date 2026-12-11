import Crop from "./crop.model.js";
import ApiError from "../../utils/ApiError.js";

export const createCropService = async ({ name }) => {

    const existingCrop = await Crop.findOne({
        name: {
            $regex: new RegExp(`^${name}$`, "i")
        }
    });

    if (existingCrop) {
        throw new ApiError(409, "Crop already exists");
    }

    return await Crop.create({ name });

};

export const getAllCropsService = async () => {

    return await Crop.find({ isActive: true })
        .sort({ name: 1 });

};

export const getCropByIdService = async (id) => {

    const crop = await Crop.findById(id);

    if (!crop) {
        throw new ApiError(404, "Crop not found");
    }

    return crop;

};