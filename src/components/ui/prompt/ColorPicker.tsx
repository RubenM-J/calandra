import { t } from "i18next";
import React from "react";

interface ColorPickerProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}

const ColorPicker: React.FC<ColorPickerProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  return (
    <div>
      <label className="block text-sm mb-1">{t("color")}</label>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value}
          onChange={onChange}
          disabled={disabled}
          className="w-12 h-8 sm:w-16 sm:h-10 rounded-md border border-gray-300 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        />
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full" style={{ background: value }} />
          <span className="text-sm text-gray-600">{value}</span>
        </div>
      </div>
    </div>
  );
};

export default ColorPicker;