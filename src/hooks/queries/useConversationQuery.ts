import { useQuery } from "@tanstack/react-query";
import { fetchConversations } from "../../api/chathub/conversations";
import { ConversationResponse } from "../../types/conversation";

export function useConversationsQuery() {
  return useQuery<ConversationResponse[], Error>({
    queryKey: ["conversations"],
    queryFn: async () => {
      return await fetchConversations();
    },
  });
}
