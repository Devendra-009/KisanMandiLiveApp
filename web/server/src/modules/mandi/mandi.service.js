import Mandi from "./mandi.model.js";
import ApiError from "../../utils/ApiError.js";

export const createMandiService = async (data) => {

    const existing = await Mandi.findOne({
        name: data.name,
        district: data.district,
        state: data.state
    });

    if (existing) {
        throw new ApiError(409, "Mandi already exists");
    }

    return await Mandi.create(data);

};

export const getAllMandisService = async () => {

    return await Mandi.find({ isActive: true })
        .sort({ state: 1, district: 1, name: 1 });

};

export const getMandiByIdService = async (id) => {

    const mandi = await Mandi.findById(id);

    if (!mandi) {
        throw new ApiError(404, "Mandi not found");
    }

    return mandi;

};

export const searchMandisService = async ({ state, district }) => {

    const filter = {};

    if (state) {
        filter.state = new RegExp(state, "i");
    }

    if (district) {
        filter.district = new RegExp(district, "i");
    }

    filter.isActive = true;

    return await Mandi.find(filter)
        .sort({ name: 1 });

};