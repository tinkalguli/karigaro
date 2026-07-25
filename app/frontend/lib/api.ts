import axios, { AxiosError, type AxiosInstance } from "axios";
import type { ApiErrorBody, ApiSuccess } from "@/types";

const AUTH_TOKEN_KEY = "karigaro:admin_token";

export function getAuthToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token: string | null) {
  if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
  else localStorage.removeItem(AUTH_TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  details?: Record<string, string[]>;

  constructor(message: string, status: number, details?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

function createClient(): AxiosInstance {
  const client = axios.create({
    baseURL: "/api/v1",
    headers: { Accept: "application/json" },
  });

  client.interceptors.request.use((config) => {
    const token = getAuthToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;

    // Rails CSRF for non-GET (session cookie not used for JWT, but keeps
    // CSRF protection active if cookie sessions are added later).
    const csrf = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content;
    if (csrf && config.method && config.method.toLowerCase() !== "get") {
      config.headers["X-CSRF-Token"] = csrf;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiErrorBody>) => {
      const message = error.response?.data?.error?.message || error.message || "Request failed";
      const status = error.response?.status || 0;
      const details = error.response?.data?.error?.details;
      if (status === 401 && window.location.pathname.startsWith("/admin") && !window.location.pathname.endsWith("/login")) {
        setAuthToken(null);
        window.location.assign("/admin/login");
      }
      return Promise.reject(new ApiError(message, status, details));
    },
  );

  return client;
}

export const api = createClient();

export async function getData<T>(url: string, params?: Record<string, unknown>): Promise<ApiSuccess<T>> {
  const { data } = await api.get<ApiSuccess<T>>(url, { params });
  return data;
}

export async function postData<T>(url: string, body?: unknown): Promise<ApiSuccess<T>> {
  const { data } = await api.post<ApiSuccess<T>>(url, body);
  return data;
}

export async function patchData<T>(url: string, body?: unknown): Promise<ApiSuccess<T>> {
  const { data } = await api.patch<ApiSuccess<T>>(url, body);
  return data;
}
