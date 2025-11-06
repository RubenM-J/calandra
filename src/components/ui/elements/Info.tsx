import React from "react";

interface InfoProps {
  message: string;
  className?: string;
  icon?: React.ReactNode;
}

const Info: React.FC<InfoProps> = ({ message, className = "", icon }) => {
  return (
    <div className={`flex flex-col items-center justify-center h-full min-h-screen ${className}`}>
      {icon && (
        <div className="text-gray-500 mb-3">
          {icon}
        </div>
      )}
      <p className="text-gray-500 text-center">{message}</p>
    </div>
  );
};

export default Info;