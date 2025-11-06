import React, { ReactNode } from "react";

interface FormWrapperProps {
  onSubmit: (e: React.FormEvent) => void;
  children: ReactNode;
  className?: string;
}

const FormWrapper: React.FC<FormWrapperProps> = ({ onSubmit, children, className = "" }) => {
  return (
    <form onSubmit={onSubmit} className={`space-y-6 ${className}`}>
      {children}
    </form>
  );
};

export default FormWrapper;
