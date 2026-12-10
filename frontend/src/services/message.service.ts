import apiClient from '../lib/axios';
import type { ApiResponse } from '../types/api.types';
import type { ChatMessage } from '../types/message.types';

export async function getMessageHistory(
  otherUserId: string
): Promise<ChatMessage[]> {
  const { data } = await apiClient.get<
    ApiResponse<{ messages: ChatMessage[] }>
  >(`/messages/${otherUserId}`);
  return data.data?.messages ?? [];
}
