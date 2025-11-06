import { t } from "i18next";
import React from "react";

interface LoadingProps {
  message?: string;
  size?: "sm" | "md" | "lg";
}

const Loading: React.FC<LoadingProps> = ({ 
  message = t("loading"), 
  size = "md",
}) => {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6", 
    lg: "h-8 w-8"
  };

  return (
    <div className={`flex items-center justify-center gap-2 text-gray-400 w-full h-full min-h-[200px]`}>
      <div className={`animate-spin rounded-full border-2 border-gray-300 border-t-gray-600 ${sizeClasses[size]}`}></div>
      <span className="hidden sm:inline">{message}</span>
    </div>
  );
};

export default Loading;