import api from "@/api/axios";

export const getProfile = async () => {
    const res = await api.get("/users/profile");
    return res.data;
};

export const updateProfile = async (formData) => {
    const res = await api.put(
        "/users/profile",
        formData,
        {
            headers: {
                "Content-Type":
                    "multipart/form-data",
            },
        }
    );

    return res.data;
};

export const getProfileCompletion =
    async () => {
        const res = await api.get(
            "/users/profile/completion"
        );

        return res.data;
    };