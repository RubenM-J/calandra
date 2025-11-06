import React, { ReactNode } from "react";

interface ButtonWrapperProps {
  children: ReactNode;
  className?: string;
}

const ButtonWrapper: React.FC<ButtonWrapperProps> = ({ children, className = "" }) => {
  return (
    <div className={`flex justify-end gap-3 pt-4 ${className}`}>
      {children}
    </div>
  );
};

export default ButtonWrapper;