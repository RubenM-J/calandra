import { t } from "i18next";
import React from "react";

interface ErrorProps {
  message?: string;
  className?: string;
}

const Error: React.FC<ErrorProps> = ({ 
  message = t("error"), 
  className = "" 
}) => {
  return (
    <div className={`flex items-center justify-center gap-2 text-gray-400 ${className}`}>
      <span>{message}</span>
    </div>
  );
};

export default Error;