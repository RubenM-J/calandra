import React, { ReactNode } from "react";
import InputLabel from "../../labels/InputLabel";

interface InputTextProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  icon?: ReactNode;
  placeholder?: string;
  type?: "text" | "email" | "password" | "tel" | "url" | "number";
  className?: string;
  disabled?: boolean;
  required?: boolean;
  maxLength?: number;
  minLength?: number;
  pattern?: string;
}

const InputText: React.FC<InputTextProps> = ({
  value,
  onChange,
  label,
  icon,
  placeholder,
  type = "text",
  className = "",
  disabled = false,
  required = false,
  maxLength,
  minLength,
  pattern,
}) => {
  return (
    <div className="space-y-2">
      {label && <InputLabel text={label} icon={icon} />}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-cal-orange focus:border-transparent ${className}`}
        disabled={disabled}
        required={required}
        maxLength={maxLength}
        minLength={minLength}
        pattern={pattern}
      />
    </div>
  );
};

export default InputText;
