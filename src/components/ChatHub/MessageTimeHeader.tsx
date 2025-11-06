import React from "react";
import dayjs from "dayjs";

type MessageTimeHeaderProps = {
  date: string | Date;
};

const MessageTimeHeader: React.FC<MessageTimeHeaderProps> = ({ date }) => {
  const formatDateHeader = (timestamp: string | Date) => {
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

    if (!parsedDate.isValid()) return "";

    const now = dayjs();

    if (parsedDate.isSame(now, "day")) {
      return "Vandaag";
    }
    if (parsedDate.isSame(now.subtract(1, "day"), "day")) {
      return "Gisteren";
    }
    if (parsedDate.isSame(now, "week")) {
      return parsedDate.format("dddd");
    }
    if (parsedDate.isSame(now, "year")) {
      return parsedDate.format("DD MMMM");
    }

    return parsedDate.format("DD MMMM YYYY");
  };

  const formattedDate = formatDateHeader(date);

  if (!formattedDate) return null;

  return (
    <div className="flex items-center justify-center my-4">
      <div className="flex-1 h-px bg-gray-300"></div>
      <div className="px-4 py-1.5 mx-4 bg-gray-100 rounded-full flex items-center justify-center">
        <span className="text-xs text-gray-600 font-medium leading-none">
          {formattedDate}
        </span>
      </div>
      <div className="flex-1 h-px bg-gray-300"></div>
    </div>
  );
};

export default MessageTimeHeader;
