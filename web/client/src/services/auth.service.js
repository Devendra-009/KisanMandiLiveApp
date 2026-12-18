import api from "@/api/axios";

export const registerUser = async (data) => {
  const response = await api.post("/auth/register", data);
  return response.data;
};

export const loginUser = async (data) => {
  const response = await api.post("/auth/login", data);
  return response.data;
};

export const loginWithGoogle = async ({ credential, role = "farmer" }) => {
  if (!credential) throw new Error("Google credential is missing.");
  const response = await api.post("/auth/google", { credential, role });
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

export const logoutUser = async () => {
  try {
    const response = await api.post("/auth/logout");
    return response.data;
  } finally {}
};
