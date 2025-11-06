import React, { ReactNode, cloneElement, isValidElement } from "react";

interface InfoLabelProps {
  icon: ReactNode;
  text: string;
  className?: string;
}

const InfoLabel: React.FC<InfoLabelProps> = ({ 
  icon, 
  text,
  className = "" 
}) => {
  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      <div className="text-gray-400">
        {isValidElement(icon) 
          ? cloneElement(icon, { 
              className: 'h-4 w-4'
            } as any) 
          : icon
        }
      </div>
      <span className="text-sm">{text}</span>
    </div>
  );
};

export default InfoLabel;
