import React, { ReactNode } from "react";
import InputLabel from "../../labels/InputLabel";

interface InputCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  icon?: ReactNode;
  checkedText?: string;
  uncheckedText?: string;
  disabled?: boolean;
  required?: boolean;
}

const InputCheckbox: React.FC<InputCheckboxProps> = ({
  checked,
  onChange,
  label,
  icon,
  checkedText,
  uncheckedText,
  disabled = false,
  required = false,
}) => {
  return (
    <div className="space-y-2">
      {label && <InputLabel text={label} icon={icon} />}
      <div className="flex items-center space-x-4">
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
            disabled={disabled}
            required={required}
          />
          {(checkedText || uncheckedText) && (
            <span className="ml-2 text-sm text-gray-700">
              {checked ? checkedText : uncheckedText}
            </span>
          )}
        </label>
      </div>
    </div>
  );
};

export default InputCheckbox;
