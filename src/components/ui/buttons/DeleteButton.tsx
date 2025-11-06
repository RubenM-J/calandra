import React from "react";
import { TrashIcon } from "@heroicons/react/24/outline";

interface DeleteButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isDeleting?: boolean;
  count: number;
  deletingText?: string;
  className?: string;
}

const DeleteButton: React.FC<DeleteButtonProps> = ({
  onClick,
  disabled = false,
  isDeleting = false,
  count,
  deletingText = "Deleting...",
  className = ""
}) => {
  const baseClasses = "ml-2 px-3 py-2 rounded-full bg-red-500 text-white hover:bg-red-600 transition-transform active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const combinedClasses = className ? `${baseClasses} ${className}` : baseClasses;

  return (
    <button
      className={combinedClasses}
      onClick={onClick}
      disabled={disabled || isDeleting}
      type="button"
    >
      <TrashIcon className="h-4 w-4" />
      <span className="btn-text">{isDeleting ? deletingText : `Delete (${count})`}</span>
    </button>
  );
};

export default DeleteButton;
