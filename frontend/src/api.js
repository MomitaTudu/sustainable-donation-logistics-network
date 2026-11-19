import axios from "axios";
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";


// ---- token storage (localStorage: simple for development) ----
export const getAccess = () => localStorage.getItem("access");
export const getRefresh = () => localStorage.getItem("refresh");
export function setTokens({ access, refresh }) {
  if (access) localStorage.setItem("access", access);
  if (refresh) localStorage.setItem("refresh", refresh);
}
export function clearTokens() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
}

const api = axios.create({ baseURL: API_URL });

// Send the access token with every request.
api.interceptors.request.use((config) => {
  const token = getAccess();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the access token has expired, get a new one with the refresh token and retry once.
let refreshing = null;
const NO_RETRY = ["/auth/login/", "/auth/register/", "/auth/refresh/", "/auth/logout/"];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const skip = !original || NO_RETRY.some((p) => original.url?.includes(p));
    if (error.response?.status === 401 && !original._retry && getRefresh() && !skip) {
      original._retry = true;
      try {
        refreshing =
          refreshing ||
          axios.post(`${API_URL}/auth/refresh/`, { refresh: getRefresh() }).finally(() => {
            refreshing = null;
          });
        const { data } = await refreshing;
        setTokens(data); // the server rotates the refresh token, so keep the new one
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch {
        clearTokens();
        window.dispatchEvent(new Event("auth:expired"));
      }
    }
    return Promise.reject(error);
  }
);

/** Turns a DRF error response into { general, fields } so forms can show it. */
export function parseError(err) {
  const data = err?.response?.data;
  if (!err?.response) {
    return { general: "Cannot reach the server. Check your connection and try again.", fields: {} };
  }
  if (!data || typeof data !== "object") {
    return { general: "Something went wrong on our side. Please try again.", fields: {} };
  }
  const fields = {};
  let general = typeof data.detail === "string" ? data.detail : "";
  for (const [key, value] of Object.entries(data)) {
    if (key === "detail") continue;
    const text = Array.isArray(value) ? value.join(" ") : typeof value === "string" ? value : "Invalid value.";
    if (key === "non_field_errors") general = text;
    else fields[key] = text;
  }
  return { general, fields };
}

export default api;
