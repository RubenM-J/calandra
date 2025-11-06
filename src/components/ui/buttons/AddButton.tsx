import React from "react";
import { PlusIcon } from "@heroicons/react/24/outline";

interface AddButtonProps {
  onClick: () => void;
  text: string;
  disabled?: boolean;
  className?: string;
}

const AddButton: React.FC<AddButtonProps> = ({ 
  onClick, 
  text, 
  disabled = false,
  className = "" 
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`btn-colors inline-flex items-center rounded-full px-3 py-2 transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      <PlusIcon className="h-4 w-4 shrink-0 stroke-[3]" />
      <span className="btn-text">{text}</span>
    </button>
  );
};

export default AddButton;
