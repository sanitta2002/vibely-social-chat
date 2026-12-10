import { API_ENDPOINTS } from '../constants/api.constants';
import apiClient from '../lib/axios';
import type { ApiResponse } from '../types/api.types';
import type {
  AuthResponse,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
} from '../types/auth.types';
import type { UserProfile } from '../types/user.types';
import { clearTokens, saveTokens } from '../utils/token';

export async function register(payload: RegisterPayload): Promise<UserProfile> {
  const { data } = await apiClient.post<ApiResponse<AuthResponse>>(
    API_ENDPOINTS.AUTH_REGISTER,
    payload
  );

  if (!data.data) throw new Error('Invalid registration response.');
  saveTokens({
    accessToken: data.data.accessToken,
    refreshToken: data.data.refreshToken,
  });
  return data.data.user;
}

export async function login(payload: LoginPayload): Promise<UserProfile> {
  const { data } = await apiClient.post<ApiResponse<AuthResponse>>(
    API_ENDPOINTS.AUTH_LOGIN,
    payload
  );

  if (!data.data) throw new Error('Invalid login response.');
  saveTokens({
    accessToken: data.data.accessToken,
    refreshToken: data.data.refreshToken,
  });
  return data.data.user;
}

export async function logout(): Promise<void> {
  try {
    await apiClient.post(API_ENDPOINTS.AUTH_LOGOUT);
  } finally {
    clearTokens();
  }
}

export async function fetchMe(): Promise<UserProfile> {
  const { data } = await apiClient.get<ApiResponse<{ user: UserProfile }>>(
    API_ENDPOINTS.AUTH_ME
  );
  if (!data.data) throw new Error('Failed to load user.');
  return data.data.user;
}

export async function changePassword(
  payload: ChangePasswordPayload
): Promise<string> {
  const { data } = await apiClient.put<ApiResponse>(
    API_ENDPOINTS.AUTH_PASSWORD,
    payload
  );
  return data.message;
}
