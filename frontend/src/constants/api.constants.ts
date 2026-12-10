export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'vibely_access_token',
  REFRESH_TOKEN: 'vibely_refresh_token',
} as const;

export const API_ENDPOINTS = {
  AUTH_REGISTER: '/auth/register',
  AUTH_LOGIN: '/auth/login',
  AUTH_REFRESH: '/auth/refresh',
  AUTH_LOGOUT: '/auth/logout',
  AUTH_ME: '/auth/me',
  AUTH_PASSWORD: '/auth/password',
  USERS_ME: '/users/me',
  USERS_LIST: '/users',
} as const;
