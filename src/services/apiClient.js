import axios from "axios";
import conf from "../config";

const apiClient = axios.create({
  baseURL: conf.apiBaseUrl,
  timeout: 30000,
});

apiClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("token");
  const companyId = sessionStorage.getItem("companyId");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (companyId) {
    config.headers.companyid = companyId;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";
    const isAuthRequest =
      requestUrl.includes("users/login") ||
      requestUrl.includes("users/forgot-password") ||
      requestUrl.includes("users/verify-otp") ||
      requestUrl.includes("users/reset-password");

    if (status === 401 && !isAuthRequest) {
      sessionStorage.clear();
      if (window.location.pathname !== "/") {
        window.location.replace("/");
      }
    }

    const responseData = error.response?.data;
    const rawMessage =
      responseData?.message ||
      responseData?.error ||
      (typeof responseData === "string" ? responseData : "") ||
      error.message ||
      "Something went wrong";

    const message = Array.isArray(rawMessage)
      ? rawMessage.join(", ")
      : String(rawMessage);

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.data = responseData;
    return Promise.reject(normalizedError);
  }
);

export default apiClient;
