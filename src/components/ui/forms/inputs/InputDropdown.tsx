import React, { ReactNode } from "react";
import InputLabel from "../../labels/InputLabel";

interface InputDropdownProps {
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
  label?: string;
  icon?: ReactNode;
  className?: string;
  disabled?: boolean;
  required?: boolean;
}

const InputDropdown: React.FC<InputDropdownProps> = ({
  value,
  onChange,
  children,
  label,
  icon,
  className = "",
  disabled = false,
  required = false,
}) => {
  return (
    <div className="space-y-2">
      {label && <InputLabel text={label} icon={icon} />}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm ${className}`}
        disabled={disabled}
        required={required}
      >
        {children}
      </select>
    </div>
  );
};

export default InputDropdown;
