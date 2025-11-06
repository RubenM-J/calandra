import React from "react";
import { ConversationResponse, MessageResponse } from "../../types/conversation";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import customParseFormat from "dayjs/plugin/customParseFormat";
import localizedFormat from "dayjs/plugin/localizedFormat";
import "dayjs/locale/en";
import "dayjs/locale/fr";
import "dayjs/locale/nl";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);
dayjs.extend(localizedFormat);

type ConversationListItemProps = {
  conversation: ConversationResponse;
  onSelect: (conversation: ConversationResponse) => void;
  selected?: boolean;
};

const ConversationListItem: React.FC<ConversationListItemProps> = ({
  conversation,
  onSelect,
  selected,
}) => {
  const lastMessageAtRaw = conversation?.lastMessageAt;
  let displayDay = "";
  let displayTime = "";
  
  if (lastMessageAtRaw && lastMessageAtRaw !== 'null' && lastMessageAtRaw !== 'undefined') {
    const parsedWithDayjs = dayjs.utc(lastMessageAtRaw, 'DD/MM/YYYY, HH:mm').local();
    
    if (parsedWithDayjs.isValid()) {
      displayTime = parsedWithDayjs.format("HH:mm");
      
      if (parsedWithDayjs.isSame(dayjs(), 'day')) {
        displayDay = "Vandaag";
      } else if (parsedWithDayjs.isSame(dayjs().subtract(1, 'day'), 'day')) {
        displayDay = "Gisteren";
      } else {
        displayDay = parsedWithDayjs.format("DD MMMM");
      }
    } else {
      displayDay = "Invalid date";
      displayTime = "";
    }
  } else {
    displayDay = "No date";
    displayTime = "";
  }

  const fullTimestamp = displayTime ? `${displayDay} ${displayTime}` : displayDay;

  const lastMessage: MessageResponse | undefined =
    conversation?.lastMessage as any;

  const getLastMessagePreview = () => {
    if (!lastMessage) return "";

    const kind = lastMessage.kind;
    const isImage =
      kind === 1 ||
      kind === "Image" ||
      (typeof kind === "string" && kind.toLowerCase() === "image");

    if (isImage) {
      return "📷 Afbeelding";
    }

    return lastMessage.content ?? "";
  };

  const lastMessageContent = getLastMessagePreview();

  const getUnreadStatus = () => {
    if (!lastMessage) return { unreadBySalon: false, unreadByClient: false };
    
    const isFromClient = !Boolean(lastMessage.isFromSalon);
    const isFromSalon = Boolean(lastMessage.isFromSalon);
    
    const readBySalon = Boolean(
      lastMessage.readBySalon ?? 
      (lastMessage as any)?.ReadBySalon ?? 
      false
    );
    
    const readByClient = Boolean(
      lastMessage.readByClient ?? 
      (lastMessage as any)?.ReadByClient ?? 
      false
    );
    
    const unreadBySalon = isFromClient && !readBySalon;
    const unreadByClient = isFromSalon && !readByClient;
    
    return { unreadBySalon, unreadByClient, readByClient };
  };

  const { unreadBySalon, readByClient } = getUnreadStatus();

  return (
    <div
      className={`relative cursor-pointer transition transform active:scale-95 duration-100 ease-in-out hover:scale-105 p-2 mb-3 w-full min-h-[72px] box-border ${
        selected ? "border-2 border-[#FE7C48]" : ""
      } ${unreadBySalon ? "bg-blue-50" : ""}`}
      style={{
        background: unreadBySalon ? "#EFF6FF" : "#EBEBEB",
        borderRadius: 16,
        border: selected ? "2px solid #FE7C48" : unreadBySalon ? "1px solid #DBEAFE" : "1px solid #D6D6D6",
        overflow: "hidden",
      }}
      onClick={() => onSelect(conversation)}
    >
      {lastMessage && lastMessage.isFromSalon && (
        <div className="absolute right-2 top-2 flex items-center justify-center">
          {readByClient ? (
            <div className="relative">
              <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                <svg 
                  className="w-2.5 h-2.5 text-white" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={3} 
                    d="M5 13l4 4L19 7" 
                  />
                </svg>
              </div>
            </div>
          ) : (
            <div className="relative">
              <div className="w-4 h-4 border-2 border-gray-400 rounded-full bg-white shadow-md" />
            </div>
          )}
        </div>
      )}
      
      {unreadBySalon && (
        <div className="absolute right-2 top-8 flex items-center justify-center">
          <div className="relative">
            <div className="w-4 h-4 bg-red-500 rounded-full shadow-md animate-pulse" />
            <div className="absolute top-0 left-0 w-4 h-4 bg-red-500 rounded-full animate-ping opacity-75" />
          </div>
        </div>
      )}

      <div className="absolute right-2 bottom-2">
        <span className="text-[10px] text-gray-500 bg-white/80 px-1.5 py-0.5 rounded-full shadow-sm">
          {fullTimestamp || lastMessageAtRaw || "No timestamp"}
        </span>
      </div>

      <div className="flex items-center justify-between max-w-full">
        <span 
          className={`font-bold text-sm truncate max-w-[70%] block ${
            unreadBySalon ? "text-gray-900" : ""
          }`}
        >
          {conversation?.client?.fullName ?? "—"}
        </span>
      </div>
      <p 
        className={`text-xs truncate pr-8 max-w-full whitespace-nowrap overflow-hidden ${
          unreadBySalon ? "text-gray-800 font-medium" : "text-gray-700"
        }`}
      >
        {lastMessageContent}
      </p>
    </div>
  );
};

export default ConversationListItem;
