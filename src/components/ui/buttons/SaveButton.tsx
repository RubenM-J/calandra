import React from "react";

interface SaveButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isSaving?: boolean;
  text?: string;
  savingText?: string;
  className?: string;
  icon?: React.ReactNode;
}

const SaveButton: React.FC<SaveButtonProps> = ({
  onClick,
  disabled = false,
  isSaving = false,
  text = "Save Changes",
  savingText = "Saving...",
  className = "",
  icon
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled || isSaving}
      className={`px-6 py-2 bg-cal-orange text-white rounded-lg hover:bg-cal-orange/90 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 ${className}`}
      type="button"
    >
      {icon && !isSaving && icon}
      {isSaving ? savingText : text}
    </button>
  );
};

export default SaveButton;
