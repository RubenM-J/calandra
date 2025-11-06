import React, { useEffect, useRef, useState } from "react";
import { NormalizedMessageResponse } from "../../types/conversation";
import MessageBubbleClient from "./MessageBubbleClient";
import MessageBubbleSalon from "./MessageBubbleSalon";
import MessageTimeHeader from "./MessageTimeHeader";
import { ChevronDownIcon } from "@heroicons/react/24/solid";
import dayjs from "dayjs";

type ConversationMessagesProps = {
  messages: NormalizedMessageResponse[];
  onImageClick: (imageUrl: string) => void;
};

const ConversationMessages: React.FC<ConversationMessagesProps> = ({
  messages,
  onImageClick,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;

    setShowScrollToBottom(!isNearBottom);
  };

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const renderMessagesWithHeaders = () => {
    const elements: React.ReactElement[] = [];
    let lastDate: string | null = null;

    messages.forEach((msg, index) => {
      const msgDate = getMessageDate(msg.sentAt);

      if (msgDate && msgDate !== lastDate) {
        const headerKey = `header-${msgDate}-${msg.id ?? index}`;
        elements.push(
          <MessageTimeHeader key={headerKey} date={msg.sentAt} />
        );
        lastDate = msgDate;
      }

      const messageKey = `msg-${msg.id ?? index}`;
      if (msg.isFromSalon) {
        elements.push(
          <MessageBubbleSalon key={messageKey} message={msg} onImageClick={onImageClick} />
        );
      } else {
        elements.push(
          <MessageBubbleClient key={messageKey} message={msg} onImageClick={onImageClick} />
        );
      }
    });

    return elements;
  };

  const getMessageDate = (timestamp: string | Date): string | null => {
    if (!timestamp) return null;

    const tsString =
      typeof timestamp === "string"
        ? timestamp
        : timestamp instanceof Date
        ? timestamp.toISOString()
        : String(timestamp);

    let parsedDate = dayjs(tsString);
    if (!parsedDate.isValid() && tsString.includes("/")) {
      parsedDate = dayjs(tsString, "DD/MM/YYYY, HH:mm");
    }

    return parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : null;
  };

  return (
    <div className="relative flex-1 h-full w-full">
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto h-full w-full bg-[#EBEBEB]"
        onScroll={handleScroll}
      >
        <div className="px-4 py-2 space-y-1">
          {renderMessagesWithHeaders()}
          <div ref={bottomRef} />
        </div>
      </div>
      {showScrollToBottom && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-4 right-4 bg-white border border-gray-300 rounded-full p-2 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 z-10"
          title="Scroll to bottom"
          type="button"
        >
          <ChevronDownIcon className="h-5 w-5 text-gray-600" />
        </button>
      )}
    </div>
  );
};

export default ConversationMessages;
