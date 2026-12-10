import { API_ENDPOINTS } from '../constants/api.constants';
import apiClient from '../lib/axios';
import type { ApiResponse } from '../types/api.types';
import type {
  LookingForOption,
  UpdateProfilePayload,
  UserProfile,
} from '../types/user.types';

export async function updateMyProfile(
  payload: UpdateProfilePayload
): Promise<UserProfile> {
  const { data } = await apiClient.put<ApiResponse<{ user: UserProfile }>>(
    API_ENDPOINTS.USERS_ME,
    payload
  );
  if (!data.data) throw new Error('Failed to update profile.');
  return data.data.user;
}

export async function discoverUsers(params: {
  search?: string;
  lookingFor?: LookingForOption;
  onlineOnly?: boolean;
}): Promise<UserProfile[]> {
  const { data } = await apiClient.get<ApiResponse<{ users: UserProfile[] }>>(
    API_ENDPOINTS.USERS_LIST,
    {
      params: {
        ...(params.search?.trim() ? { search: params.search.trim() } : {}),
        ...(params.lookingFor && params.lookingFor !== 'all'
          ? { lookingFor: params.lookingFor }
          : {}),
        ...(params.onlineOnly ? { onlineOnly: true } : {}),
      },
    }
  );

  return data.data?.users ?? [];
}
