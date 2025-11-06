import React from "react";

interface DatePickerProps {
  value?: string;
  onChange: (date: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  min?: string;
  max?: string;
}

const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  placeholder,
  className = "",
  disabled = false,
  min,
  max,
}) => {
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    if (rawValue) {
      const [year, month, day] = rawValue.split("-");
      const formattedDate = `${day}/${month}/${year}`;
      onChange(formattedDate);
    } else {
      onChange("");
    }
  };

  // Convert DD/MM/YYYY format back to YYYY-MM-DD for the input
  const getInputValue = () => {
    if (!value) return "";
    
    // Check if it's already in YYYY-MM-DD format
    if (value.includes("-") && value.length === 10) {
      return value;
    }
    
    // Convert DD/MM/YYYY to YYYY-MM-DD
    const parts = value.split("/");
    if (parts.length === 3) {
      const [day, month, year] = parts;
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
    
    return "";
  };

  return (
    <div className={`relative flex-grow ${className}`}>
      <div className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z"
            clipRule="evenodd"
          />
        </svg>
      </div>
      <input
        type="date"
        value={getInputValue()}
        onChange={handleDateChange}
        placeholder={placeholder}
        disabled={disabled}
        min={min}
        max={max}
        className={`appearance-none w-full h-full pl-10 pr-4 py-5 bg-white text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-cal-orange/40 transition-all duration-150 ${
          disabled ? 'bg-gray-50 text-gray-400 cursor-not-allowed' : ''
        }`}
      />
    </div>
  );
};

export default DatePicker;
