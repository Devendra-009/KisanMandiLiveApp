import fs from "fs";
import cloudinary from "../config/cloudinary.js";

export const uploadOnCloudinary = async (localFilePath) => {

    try {

        if (!localFilePath) return null;

        const response = await cloudinary.uploader.upload(localFilePath, {

            folder: "kisan-mandi-live",

            resource_type: "image"

        });

        fs.unlinkSync(localFilePath);

        return response;

    } catch (error) {

        if (localFilePath && fs.existsSync(localFilePath)) {

            fs.unlinkSync(localFilePath);

        }

        throw error;
    }
};

export const deleteFromCloudinary = async (publicId) => {

    if (!publicId) return;

    await cloudinary.uploader.destroy(publicId);
};