import React from "react";
import { ChevronLeftIcon } from "@heroicons/react/24/solid";

type BackButtonProps = {
  onClick: () => void;
  text?: string;
};

const BackButton: React.FC<BackButtonProps> = ({
  onClick,
  text,
}) => {
  return (
    <button onClick={onClick} className={`flex items-center gap-2`}>
      <ChevronLeftIcon className="h-4 w-4" />
      {text && (
        <span className="text-lg font-semibold">{text}</span>
      )}
    </button>
  );
};

export default BackButton;