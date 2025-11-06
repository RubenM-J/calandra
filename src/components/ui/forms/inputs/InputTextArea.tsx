import React, { ReactNode } from "react";
import InputLabel from "../../labels/InputLabel";

interface InputTextAreaProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  icon?: ReactNode;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  required?: boolean;
  maxLength?: number;
  minLength?: number;
  rows?: number;
}

const InputTextArea: React.FC<InputTextAreaProps> = ({
  value,
  onChange,
  label,
  icon,
  placeholder,
  className = "",
  disabled = false,
  required = false,
  maxLength,
  minLength,
  rows = 4,
}) => {
  return (
    <div className="space-y-2">
      {label && <InputLabel text={label} icon={icon} />}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-cal-orange focus:border-transparent ${className}`}
        disabled={disabled}
        required={required}
        maxLength={maxLength}
        minLength={minLength}
        rows={rows}
      />
    </div>
  );
};

export default InputTextArea;
