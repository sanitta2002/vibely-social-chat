import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, API_ENDPOINTS } from '../constants/api.constants';
import type { ApiResponse } from '../types/api.types';
import type { AuthTokens } from '../types/auth.types';
import { clearTokens, getStoredTokens, saveTokens } from '../utils/token';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const { accessToken } = getStoredTokens();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiResponse>) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;

    const isAuthRoute =
      originalRequest?.url?.includes(API_ENDPOINTS.AUTH_LOGIN) ||
      originalRequest?.url?.includes(API_ENDPOINTS.AUTH_REGISTER) ||
      originalRequest?.url?.includes(API_ENDPOINTS.AUTH_REFRESH);

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthRoute
    ) {
      originalRequest._retry = true;
      const { refreshToken } = getStoredTokens();

      if (refreshToken) {
        try {
          const refreshRes = await axios.post<ApiResponse<AuthTokens>>(
            `${API_BASE_URL}${API_ENDPOINTS.AUTH_REFRESH}`,
            { refreshToken },
            { withCredentials: true }
          );

          const newTokens = refreshRes.data?.data;
          if (newTokens?.accessToken && newTokens?.refreshToken) {
            saveTokens(newTokens);
            originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`;
            return apiClient(originalRequest);
          }
        } catch {
          clearTokens();
        }
      } else {
        clearTokens();
      }
    }

    const message =
      error.response?.data?.message || error.message || 'Request failed.';
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
