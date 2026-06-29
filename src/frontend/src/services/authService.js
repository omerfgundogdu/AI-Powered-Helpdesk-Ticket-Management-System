import apiClient from "./apiClient";

export async function loginRequest(payload) {
  const response = await apiClient.post("/auth/login", payload);
  return response.data;
}

export async function registerRequest(payload) {
  const response = await apiClient.post("/auth/register", payload);
  return response.data;
}
