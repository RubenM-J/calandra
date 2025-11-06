import React from "react";

interface StaffWorkDayProps {
  day: string;
  dayNames: { full: string; short: string };
  hours: { start: string; end: string; off: boolean };
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  onOffChange: (checked: boolean) => void;
}

const StaffWorkDay: React.FC<StaffWorkDayProps> = ({
  day,
  dayNames,
  hours,
  onStartChange,
  onEndChange,
  onOffChange,
}) => {
  return (
    <div key={day} className="grid grid-cols-[80px_1fr_60px] sm:grid-cols-[100px_1fr_60px] gap-2 sm:gap-4 items-center">
      <span className="font-medium text-gray-700">
        <span className="sm:hidden">{dayNames.short}</span>
        <span className="hidden sm:inline">{dayNames.full}</span>
      </span>
      <div className="flex items-center gap-1 sm:gap-2">
        <input
          type="time"
          value={hours.start}
          onChange={(e) => onStartChange(e.target.value)}
          disabled={hours.off}
          className={`border border-gray-300 rounded-md px-2 py-1 sm:px-3 sm:py-2 text-sm sm:text-base ${
            hours.off ? 'bg-gray-100 text-gray-400' : 'bg-white'
          }`}
        />
        <span className="text-gray-500 text-sm sm:text-base">-</span>
        <input
          type="time"
          value={hours.end}
          onChange={(e) => onEndChange(e.target.value)}
          disabled={hours.off}
          className={`border border-gray-300 rounded-md px-2 py-1 sm:px-3 sm:py-2 text-sm sm:text-base ${
            hours.off ? 'bg-gray-100 text-gray-400' : 'bg-white'
          }`}
        />
      </div>
      <label className="flex items-center gap-1 sm:gap-2">
        <input
          type="checkbox"
          checked={hours.off}
          onChange={(e) => onOffChange(e.target.checked)}
          className="accent-cal-orange"
        />
        <span className="text-xs sm:text-sm text-gray-600">Off</span>
      </label>
    </div>
  );
};

export default StaffWorkDay;
