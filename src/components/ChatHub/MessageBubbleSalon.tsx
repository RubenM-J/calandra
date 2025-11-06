import React from "react";
import dayjs from "dayjs";
import { NormalizedMessageResponse } from "../../types/conversation";

type MessageBubbleProps = {
  message: NormalizedMessageResponse;
  onImageClick: (imageUrl: string) => void;
};

const MessageBubbleSalon: React.FC<MessageBubbleProps> = ({ message, onImageClick }) => {
  const formatTimestamp = (timestamp?: string | Date | null) => {
    if (!timestamp) return "";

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

    return parsedDate.isValid() ? parsedDate.format("HH:mm") : "";
  };

  const isImageMessage =
    message.kind === 1 && Boolean(message.image?.bucket && message.image?.key);

  const renderMessageBody = () => {
    if (isImageMessage) {
      if (message.signedImageUrl) {
        return (
          <button
            onClick={() => onImageClick(message.signedImageUrl!)}
            className="block cursor-pointer hover:opacity-90 transition-opacity"
          >
            <img
              src={message.signedImageUrl}
              alt={message.image?.key || "Chat image"}
              className="rounded-xl max-w-[240px] sm:max-w-xs h-auto object-contain border border-orange-200"
            />
          </button>
        );
      }

      return (
        <div className="text-xs text-white/80">
          {message.image?.key
            ? "Image unavailable. Please try again later."
            : "Image message"}
        </div>
      );
    }

    return (
      <span className="text-sm break-words text-white">{message.content}</span>
    );
  };

  return (
    <div className="flex flex-col items-end mb-3">
      <div
        className={`self-end ${
          isImageMessage ? "" : "px-4 py-2"
        } bg-[#FE7C48] border border-[#fca77c] rounded-2xl`}
        style={{
          maxWidth: "100%",
        }}
      >
        {renderMessageBody()}
      </div>
      {message.sentAt && (
        <span className="text-[10px] text-gray-500 mt-1 mr-1">
          {formatTimestamp(message.sentAt)}
        </span>
      )}
    </div>
  );
};

export default MessageBubbleSalon;
