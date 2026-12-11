import api from "@/api/axios";

export const getAllCrops = async () => {
    const res = await api.get("/crops");

    return res.data;
};