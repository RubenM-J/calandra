import React from "react";
import CancelButton from "../buttons/CancelButton";
import { t } from "i18next";
import DeleteButton from "../buttons/DeleteButton";
import ButtonWrapper from "../wrappers/ButtonWrapper";

interface ConfirmDeleteProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  isDeleting?: boolean;
  deleteButtonText?: string;
}

const ConfirmDelete: React.FC<ConfirmDeleteProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  isDeleting = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-sm space-y-6 border border-gray-200 relative">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-700">{message}</p>
        <ButtonWrapper>
          <CancelButton onClick={onClose} />
          <DeleteButton onClick={onConfirm} disabled={isDeleting} isDeleting={isDeleting} count={1} deletingText={t('deleting')} />
        </ButtonWrapper>
      </div>
    </div>
  );
};

export default ConfirmDelete;
