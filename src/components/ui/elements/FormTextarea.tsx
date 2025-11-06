import React, { cloneElement, isValidElement } from "react";

interface FormTextareaProps {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  textareaClassName?: string;
  id?: string;
  name?: string;
}

const FormTextarea: React.FC<FormTextareaProps> = ({
  label,
  icon,
  value,
  onChange,
  placeholder = "",
  rows = 3,
  required = false,
  disabled = false,
  className = "",
  textareaClassName = "",
  id,
  name,
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      <label 
        htmlFor={id}
        className="text-sm font-medium text-gray-700 flex items-center gap-2"
      >
        {isValidElement(icon) 
          ? cloneElement(icon, { className: 'h-4 w-4' } as any) 
          : icon
        }
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        className={`w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-cal-orange focus:border-transparent resize-none disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed ${textareaClassName}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        required={required}
        disabled={disabled}
      />
    </div>
  );
};

export default FormTextarea;