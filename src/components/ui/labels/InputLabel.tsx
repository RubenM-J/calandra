import React, { cloneElement, isValidElement } from "react";

interface InputLabelProps {
  text: string;
  icon?: React.ReactNode;
  className?: string;
  htmlFor?: string;
}

const InputLabel: React.FC<InputLabelProps> = ({ 
  text, 
  icon, 
  className = "",
  htmlFor 
}) => {
  return (
    <label 
      htmlFor={htmlFor}
      className={`text-sm font-medium text-gray-700 flex items-center gap-2 ${className}`}
    >
      {icon && (
        isValidElement(icon) 
          ? cloneElement(icon, { className: 'h-4 w-4' } as any) 
          : icon
      )}
      {text}
    </label>
  );
};

export default InputLabel;
