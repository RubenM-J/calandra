import React from "react";
import { InformationCircleIcon } from "@heroicons/react/24/outline";

interface InfoButtonProps {
  onClick: () => void;
  title?: string;
}

const InfoButton: React.FC<InfoButtonProps> = ({ onClick, title = "View details" }) => {
  return (
    <button
      onClick={onClick}
      className="p-2 rounded-full hover:bg-gray-100 transition-colors"
      title={title}
      type="button"
    >
      <InformationCircleIcon className="h-6 w-6 text-gray-600" />
    </button>
  );
};

export default InfoButton;
