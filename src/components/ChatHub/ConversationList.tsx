import React, { useEffect, useMemo, useState } from "react";
import {
  ConversationResponse,
  MessageResponse,
  NormalizedMessageResponse,
} from "../../types/conversation";
import ConversationListItem from "./ConversationListItem";
import { chatService } from "../../api/chathub/messages";
import { useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "../../hooks/useTranslation";
import Loading from "../ui/elements/Loading";
import Error from "../ui/elements/Error";
import Info from "../ui/elements/Info";

type ConversationListProps = {
  conversations: ConversationResponse[];
  loading: boolean;
  error: string | null;
  onSelect: (conversation: ConversationResponse) => void;
  selectedConversationId?: string | number | null;
  isHorizontal?: boolean;
};

const ConversationList: React.FC<ConversationListProps> = ({ 
  conversations, 
  loading, 
  error, 
  onSelect, 
  selectedConversationId,
}) => {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const [local, setLocal] = useState<ConversationResponse[]>(
    conversations ?? []
  );

  useEffect(() => {
    setLocal(conversations ?? []);
  }, [conversations]);

  const upsertConversation = (updated: ConversationResponse) => {
    if (!updated.id && (updated as any).conversationId) {
      (updated as any).id = (updated as any).conversationId;
    }

    setLocal((prev) => {
      const idx = prev.findIndex(
        (p) =>
          (p.id ?? (p as any).conversationId) ===
          (updated.id ?? (updated as any).conversationId)
      );
      let next: ConversationResponse[];
      if (idx === -1) {
        next = [updated, ...prev];
      } else {
        next = [...prev];
        next[idx] = { ...next[idx], ...updated };
        const item = next.splice(idx, 1)[0];
        next = [item, ...next];
      }
      try {
        qc.setQueryData(["conversations"], next);
      } catch {}
      return next;
    });
  };

  useEffect(() => {
    chatService.onMessageReceived((msg: NormalizedMessageResponse) => {
      if (!msg || !msg.conversationId) return;

      const updated: Partial<ConversationResponse> & {
        conversationId?: string;
        id?: string;
      } = {
        conversationId: msg.conversationId,
        id: msg.conversationId,
        lastMessageAt: msg.sentAt ?? new Date().toISOString(),
        lastMessage: msg as any,
      } as any;

      const msgFromClient = !Boolean(msg.isFromSalon);
      const readBySalon = Boolean(
        (msg as any).readBySalon ?? (msg as any).ReadBySalon
      );

      (updated as any).lastMessage = {
        ...(updated as any).lastMessage,
        readBySalon,
        ReadBySalon: (msg as any).ReadBySalon,
      };

      (updated as any).hasUnreadForSalon = Boolean(
        msgFromClient && !readBySalon
      );

      upsertConversation(updated as any);
    });

    chatService.onLastMessageRead((msg: NormalizedMessageResponse) => {
      if (!msg || !msg.conversationId) return;
      setLocal((prev) => {
        const idx = prev.findIndex(
          (p) => (p.id ?? (p as any).conversationId) === msg.conversationId
        );
        if (idx === -1) return prev;
        const copy = [...prev];
        const item = { ...copy[idx] } as any;
        if (!item.lastMessage || item.lastMessage.id === msg.id) {
          item.lastMessage = { ...item.lastMessage, ...msg };
        }
        item.hasUnreadForSalon = false;
        copy[idx] = item;
        try {
          qc.setQueryData(["conversations"], copy);
        } catch {}
        return copy;
      });
    });

    return () => {
      chatService.onMessageReceived(() => {});
      chatService.onLastMessageRead(() => {});
    };
  }, []);

  const list = useMemo(() => local.slice(), [local]);

  if (loading) return <Loading />;
  if (error) return <Error message={t("error") + ": " + error} />;
  if (list.length === 0) return <Info message={t("no_conversations_found")} />;

  return (
    <>
      <div className="md:hidden bg-white shadow-sm w-full">
          <div className="flex overflow-x-auto scrollbar-none px-4 py-3 gap-2">
            {conversations.map((conv) => (
              <ConversationListItem
                key={conv.id}
                conversation={conv}
                onSelect={onSelect}
                selected={selectedConversationId === conv.id}
              />
            ))}
          </div>
      </div>
      <aside className="hidden md:flex w-[280px] h-full flex-col items-stretch min-h-0 border-r border-slate-200 bg-white">
          <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto px-3 py-2">
              <ul className="list-none p-0 m-0">
                {conversations.map((conv) => (
                  <li key={conv.id} className="mb-2">
                    <ConversationListItem
                      conversation={conv}
                      onSelect={onSelect}
                      selected={selectedConversationId === conv.id}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>
      </aside>
    </>
  );
};

export default ConversationList;
