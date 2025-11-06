import React from "react";
import CancelButton from "../buttons/CancelButton";
import { t } from "i18next";
import ButtonWrapper from "../wrappers/ButtonWrapper";

interface ConfirmationPromptProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isProcessing?: boolean;
}

const ConfirmationPrompt: React.FC<ConfirmationPromptProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = t("confirm"),
  isProcessing = false,
}) => {
  if (!isOpen) return null;

  const handleConfirm = () => {
    console.log("Confirmation prompt - Confirm clicked");
    onConfirm();
  };

  const handleClose = () => {
    console.log("Confirmation prompt - Cancel clicked");
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
      onClick={(e) => {
        // Close on backdrop click
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-sm space-y-6 border border-gray-200 relative">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-700">{message}</p>
        <ButtonWrapper>
          <CancelButton onClick={handleClose} />
          <button
            onClick={handleConfirm}
            disabled={isProcessing}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {confirmText}
          </button>
        </ButtonWrapper>
      </div>
    </div>
  );
};

export default ConfirmationPrompt;
