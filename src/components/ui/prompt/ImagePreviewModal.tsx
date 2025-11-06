import React from "react";
import { XMarkIcon, ArrowDownTrayIcon } from "@heroicons/react/24/solid";

interface ImagePreviewModalProps {
  imageUrl: string;
  onClose: () => void;
}

const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({
  imageUrl,
  onClose,
}) => {
  const handleDownload = async () => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `image-${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download image:', error);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="absolute top-4 right-4 flex gap-2">
        <button
          onClick={handleDownload}
          className="bg-white/10 hover:bg-white/20 rounded-full p-2 transition-colors"
          aria-label="Download image"
        >
          <ArrowDownTrayIcon className="h-6 w-6 text-white" />
        </button>
        <button
          onClick={onClose}
          className="bg-white/10 hover:bg-white/20 rounded-full p-2 transition-colors"
          aria-label="Close image preview"
        >
          <XMarkIcon className="h-6 w-6 text-white" />
        </button>
      </div>
      <div
        className="max-w-[90vw] max-h-[90vh] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={imageUrl}
          alt="Full size preview"
          className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
        />
      </div>
    </div>
  );
};

export default ImagePreviewModal;
