import React, { ReactNode } from "react";
import InputLabel from "../../labels/InputLabel";

interface InputDateProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  icon?: ReactNode;
  type?: "date" | "datetime-local" | "time";
  className?: string;
  disabled?: boolean;
  required?: boolean;
  min?: string;
  max?: string;
}

const InputDate: React.FC<InputDateProps> = ({
  value,
  onChange,
  label,
  icon,
  type = "datetime-local",
  className = "",
  disabled = false,
  required = false,
  min,
  max,
}) => {
  return (
    <div className="space-y-2">
      {label && <InputLabel text={label} icon={icon} />}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm ${className}`}
        disabled={disabled}
        required={required}
        min={min}
        max={max}
      />
    </div>
  );
};

export default InputDate;
