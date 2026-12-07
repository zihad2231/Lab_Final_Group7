import axios from "axios";

export const STUB_USER_STORAGE_KEY = "course_platform_user_id";
export const TOKEN_STORAGE_KEY = "course_platform_token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const stubUserId = localStorage.getItem(STUB_USER_STORAGE_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (stubUserId) {
    config.headers["x-user-id"] = stubUserId;
  }

  return config;
});

export const getErrorMessage = (err, fallback = "Request failed") => {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (!err?.response || (err.response.status >= 500 && !err.response.data)) {
    return "Cannot reach backend server (http://localhost:5000). Make sure the server is running.";
  }
  return fallback;
};

export default api;
