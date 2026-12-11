import api from "@/api/axios";

export const getAIStatus = async () => (await api.get("/ai/status")).data;

export const getCropInsights = async (cropId) =>
  (await api.get(`/ai/crop/${cropId}`)).data;

export const predictCrop = async (formData) =>
  (await api.post("/ai/predict-crop", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  })).data;
