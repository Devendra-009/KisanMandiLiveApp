import api from "@/api/axios";

export const searchAll = async (params) => {
    const res = await api.get("/search", {
        params,
    });

    return res.data;
};