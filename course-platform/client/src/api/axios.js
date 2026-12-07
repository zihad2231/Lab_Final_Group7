import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// token expire hole (401) auto logout
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLoginCall = err.config?.url?.includes("/auth/login");
    if (err.response?.status === 401 && !isLoginCall && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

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
