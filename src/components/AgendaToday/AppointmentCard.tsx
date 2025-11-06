import {
  formatTimeFromDate,
  parseAppointmentDate,
} from "../../utils/dataUtils";
import { AppointmentData } from "../../types/agenda";
import { StaffData } from "../../types/staff";
import { TreatmentData } from "../../types/treatment";
import { ClockIcon, UserIcon } from "@heroicons/react/24/solid";
import dayjs from "dayjs";

type AppointmentCardProps = {
  appointment: AppointmentData;
  staff?: StaffData;
  treatment?: TreatmentData;
  className?: string;
  onAppointmentSelect?: (appointment: AppointmentData) => void;
  isSelected?: boolean;
};

const lightenColor = (hexColor: string, opacity = 0.15) => {
  if (!hexColor || !hexColor.startsWith("#")) {
    return "rgba(79, 70, 229, 0.15)";
  }

  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);

  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

export function AppointmentCard({
  appointment,
  staff,
  treatment,
  className = "",
  onAppointmentSelect,
  isSelected = false,
}: AppointmentCardProps) {
  const startDate = parseAppointmentDate(appointment.startDate);
  const endDate = dayjs(startDate).add(appointment.duration * 15, 'minutes');
  const startTime = formatTimeFromDate(startDate);
  const endTime = formatTimeFromDate(endDate.toDate());

  const { duration } = appointment;
  const isInlineLayout = duration < 2;
  const showClientName = duration >= 4;
  const isLargeText = duration >= 3;

  const fontSize = isLargeText
    ? { title: 16, content: 14 }
    : { title: 13, content: 11 };
  const lineHeight = !isInlineLayout ? "100%" : "";

  const handleClick = () => {
    if (onAppointmentSelect) {
      onAppointmentSelect(appointment);
    }
  };

  return (
    <div
      className={`
          rounded-[8px] pl-[12px] pr-[6px] py-[4px] text-white
          flex min-w-0
          ${isInlineLayout ? "flex-row items-center" : "flex-col justify-center"}
          ${duration == 2 ? "gap-[4px]" : "gap-[6px]"}
          ${isSelected ? "outline-2 outline-offset-0 outline-cal-orange shadow-md" : ""}
          cursor-pointer hover:brightness-105 hover:scale-[1.01] active:scale-95 hover:shadow-lg transition-all duration-150
          ${className}
        `}
      style={{
        background: lightenColor(staff?.color!, 1),
      }}
      onClick={handleClick}
      role={onAppointmentSelect ? "button" : undefined}
      tabIndex={onAppointmentSelect ? 0 : undefined}
      onKeyDown={(e) => {
        if (onAppointmentSelect && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          handleClick();
        }
      }}
      aria-pressed={isSelected}
    >
      <div
        className="appointment-card-text-title truncate"
        style={{
          fontSize: fontSize.title,
          lineHeight,
        }}
      >
        {treatment?.name || "Treatment"}
      </div>

      <div
        className={`
            min-w-0
            ${isInlineLayout ? "flex flex-row items-center" : "flex flex-col gap-[3px]"}
          `}
        style={{
          fontSize: fontSize.content,
          lineHeight,
        }}
      >
        <div className="appointment-card-text-hours flex gap-1 items-center flex-shrink-0">
          <ClockIcon className="h-3 w-3 flex-shrink-0 text-white" />
          <span className="whitespace-nowrap">
            {startTime} – {endTime}
          </span>
        </div>

        {showClientName && (
          <div className="appointment-card-text-hours flex items-center gap-1 overflow-hidden">
            <UserIcon className="h-3 w-3 flex-shrink-0 text-white" />
            <span className="truncate">
              {appointment?.clientId || "test_client@gmail.com"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
