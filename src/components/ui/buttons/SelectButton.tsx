import React from "react";

interface SelectButtonProps {
  onClick: () => void;
  text: string;
  icon: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

const SelectButton: React.FC<SelectButtonProps> = ({
  onClick,
  text,
  icon,
  className = "",
  disabled = false,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full p-4 border-2 border-dashed border-gray-200 rounded-xl hover:border-cal-orange hover:bg-cal-orange/5 transition-colors flex items-center justify-center gap-2 text-gray-600 hover:text-cal-orange disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-gray-200 disabled:hover:bg-transparent disabled:hover:text-gray-600 ${className}`}
    >
      {icon}
      {text}
    </button>
  );
};

export default SelectButton;
