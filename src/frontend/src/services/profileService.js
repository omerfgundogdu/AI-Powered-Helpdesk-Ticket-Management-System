import apiClient from "./apiClient";

export async function getProfile() {
  const response = await apiClient.get("/profile");
  return response.data;
}

export async function changePassword(payload) {
  const response = await apiClient.put("/profile/password", payload);
  return response.data;
}
