import axios from "axios";
import { API_BASE_URL, STORAGE_KEY } from "../utils/config";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      localStorage.getItem(STORAGE_KEY) &&
      unauthorizedHandler
    ) {
      unauthorizedHandler(error);
    }

    return Promise.reject(error);
  },
);

export function getApiErrorMessage(error, fallback = "Something went wrong.") {
  const responseData = error?.response?.data;

  if (typeof responseData === "string" && responseData.trim()) {
    return responseData;
  }

  if (responseData?.message) {
    return responseData.message;
  }

  if (responseData?.title) {
    return responseData.title;
  }

  const firstValidationMessage = responseData?.errors
    ? Object.values(responseData.errors).flat()[0]
    : null;

  if (firstValidationMessage) {
    return firstValidationMessage;
  }

  if (error?.response?.status === 403) {
    return "You do not have permission to do that.";
  }

  if (error?.response?.status >= 500) {
    return "The server hit an unexpected error.";
  }

  return fallback;
}

export default apiClient;
