import React from "react";

interface SubmitButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  text: string;
  icon?: React.ReactNode;
  className?: string;
  type?: "button" | "submit" | "reset";
}

const SubmitButton: React.FC<SubmitButtonProps> = ({
  onClick,
  disabled = false,
  text,
  icon,
  className = "",
  type = "submit",
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`px-6 py-3 rounded-xl bg-cal-orange text-white font-medium hover:bg-cal-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 ${className}`}
    >
      {icon && icon}
      <span>{text}</span>
    </button>
  );
};

export default SubmitButton;