import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { chatService } from "../../api/chathub/messages";
import { useToast } from "../../contexts/ToastContext";

const isDevelopment = import.meta.env.MODE === "development";

const ChatNotificationsListener = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    const setup = async () => {
      try {
        await chatService.connect();
        unsubscribe = chatService.onConversationNotification(() => {
          showToast("New chat message received");
          queryClient.invalidateQueries({ queryKey: ["conversations"] });
        });
      } catch (error) {
        if (isDevelopment) {
          console.error(
            "❌ Chat: Failed to initialize conversation notifications",
            error
          );
        }
      }
    };

    setup();

    return () => {
      unsubscribe?.();
    };
  }, [queryClient, showToast]);

  return null;
};

export default ChatNotificationsListener;
