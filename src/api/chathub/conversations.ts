import apiClient from "../config/apiClient";
import { ApiError } from "../config/apiError";
import { ConversationResponse } from "../../types/conversation";

export async function fetchConversations(
  signal?: AbortSignal
): Promise<ConversationResponse[]> {
  try {
    const { data } = await apiClient.get<ConversationResponse[]>(`/chats/user-conversations`, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}