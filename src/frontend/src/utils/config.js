export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5085/api";

export const API_ORIGIN = new URL(API_BASE_URL).origin;

export const STORAGE_KEY = "helpdesk.token";
