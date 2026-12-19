import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? "/api/v1" : "http://localhost:8000/api/v1");

/**
 * Central Axios instance configured for cookie-based JWT authentication.
 * Attaches credentials on every request and handles 401 unauthorized responses.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

let onUnauthorizedCallback = null;

/**
 * Register a callback invoked when any authenticated request fails with 401.
 * @param {(() => void) | null} callback
 */
export function setUnauthorizedHandler(callback) {
  onUnauthorizedCallback = callback;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || "";
    const skipRedirect = Boolean(error?.config?.skipAuthRedirect);
    const isAuthEndpoint =
      requestUrl.includes("/user/login") || requestUrl.includes("/user/register");

    if (status === 401 && !isAuthEndpoint) {
      if (typeof onUnauthorizedCallback === "function") {
        onUnauthorizedCallback();
      }
      if (
        !skipRedirect &&
        typeof window !== "undefined" &&
        window.location.pathname !== "/login"
      ) {
        window.location.assign("/login");
      }
    }

    return Promise.reject(error);
  }
);

export default api;
