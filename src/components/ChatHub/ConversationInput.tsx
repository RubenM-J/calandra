import React, { useRef, useState } from "react";
import ArrowUpIcon from "@heroicons/react/24/solid/ArrowUpIcon";
import ArrowPathIcon from "@heroicons/react/24/outline/ArrowPathIcon";
import { PlusIcon, PhotoIcon } from "@heroicons/react/24/outline";
import { useLanguage } from "../../hooks/useTranslation";

type ConversationInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onImageSelected: (file: File) => void;
  isUploadingImage?: boolean;
};

const ConversationInput: React.FC<ConversationInputProps> = ({
  value,
  onChange,
  onSend,
  onImageSelected,
  isUploadingImage = false,
}) => {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelect = () => {
    if (!isUploadingImage) {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      onImageSelected(files[0]);
      event.target.value = "";
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isUploadingImage) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (isUploadingImage) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        onImageSelected(file);
      }
    }
  };

  return (
    <div
      className={`p-3 flex items-center gap-2 w-full transition-all relative ${
        isDragging ? "bg-orange-50 border-t-2 border-t-orange-400" : ""
      }`}
      style={{
        background: isDragging ? '#FFF7ED' : '#FFF',
        borderTop: isDragging ? '2px solid #FE7C48' : '1px solid #D6D6D6',
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      
      <button
        onClick={handleFileSelect}
        className={`p-2 rounded-full transition-colors ${
          isUploadingImage ? "bg-gray-100 cursor-not-allowed" : "hover:bg-gray-100"
        }`}
        title={t("Add")}
        type="button"
        disabled={isUploadingImage}
      >
        {isUploadingImage ? (
          <ArrowPathIcon className="h-5 w-5 text-gray-400 animate-spin" />
        ) : (
          <PlusIcon className="h-5 w-5 text-gray-600" />
        )}
      </button>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={isDragging ? "Drop image here..." : t("type_message")}
        className={`flex-1 border rounded px-4 py-2 transition-all ${
          isDragging ? "border-orange-400 bg-orange-50" : ""
        }`}
        style={{
          background: isDragging ? '#FFF7ED' : '#fff',
          border: isDragging ? '2px solid #FE7C48' : '1px solid #D6D6D6',
          borderRadius: 12,
        }}
        disabled={isDragging}
      />
      {isDragging && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/90 pointer-events-none">
          <div className="flex flex-col items-center gap-2">
            <PhotoIcon className="h-12 w-12 text-orange-500" />
            <span className="text-sm font-medium text-orange-600">
              Drop image to send
            </span>
          </div>
        </div>
      )}
      <button
        onClick={onSend}
        className="px-4 py-2 rounded"
        style={{
          background: '#FE7C48',
          color: '#fff',
        }}
        type="button"
      >
        <ArrowUpIcon height={24} width={15}/>
      </button>
    </div>
  );
};

export default ConversationInput;
