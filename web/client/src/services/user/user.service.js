import api from "@/api/axios";


// ======================================================
// GET PROFILE
// ======================================================

export const getProfile = async (userId) => {

    const url = userId
        ? `/users/profile/${userId}`
        : "/users/profile";

    const { data } =
        await api.get(url);

    return data;
};


// ======================================================
// UPDATE MY PROFILE
// ======================================================

export const updateProfile = async (
    formData
) => {

    const { data } =
        await api.put(
            "/users/profile",
            formData,
            {
                headers: {
                    "Content-Type":
                        "multipart/form-data",
                },
            }
        );

    return data;
};


// ======================================================
// PROFILE COMPLETION
// ======================================================

export const getProfileCompletion =
    async () => {

        const res =
            await api.get(
                "/users/profile/completion"
            );

        return res.data;
    };