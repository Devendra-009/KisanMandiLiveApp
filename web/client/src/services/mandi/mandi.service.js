import api from "@/api/axios";

export const getAllMandis = async () => {
    const res = await api.get("/mandis");

    return res.data;
};