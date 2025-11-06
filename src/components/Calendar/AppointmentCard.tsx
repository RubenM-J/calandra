import { AppointmentData } from "../../types/agenda";
import { parse, addMinutes } from "date-fns";

type AppointmentCardProps = {
  appointment: AppointmentData;
  staffColor: string;
  top: number;
  height: number;
  width?: number;
  leftOffset?: number;
  isOverlapping?: boolean;
  overlapIndex?: number;
  totalOverlapping?: number;
  isDragging?: boolean;
  onClick?: (
    appointment: AppointmentData,
    position: { x: number; y: number }
  ) => void;
  onDragStart?: (appointment: AppointmentData, e: React.DragEvent) => void;
  onDragEnd?: () => void;
};

function getLuminance(hex: string): number {
  const rgb = hex.replace("#", "").match(/.{2}/g);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((x) => parseInt(x, 16) / 255);
  const [R, G, B] = [r, g, b].map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

function isLight(hex: string): boolean {
  return getLuminance(hex) > 0.5;
}

function darkenColor(hex: string, factor = 0.15): string {
  const num = parseInt(hex.replace("#", ""), 16);
  let r = Math.max(0, ((num >> 16) & 255) * (1 - factor));
  let g = Math.max(0, ((num >> 8) & 255) * (1 - factor));
  let b = Math.max(0, (num & 255) * (1 - factor));
  return `#${[r, g, b]
    .map((c) => Math.round(c).toString(16).padStart(2, "0"))
    .join("")}`;
}

function lightenColor(hex: string, factor = 0.15): string {
  const num = parseInt(hex.replace("#", ""), 16);
  let r = Math.min(255, ((num >> 16) & 255) + 255 * factor);
  let g = Math.min(255, ((num >> 8) & 255) + 255 * factor);
  let b = Math.min(255, (num & 255) + 255 * factor);
  return `#${[r, g, b]
    .map((c) => Math.round(c).toString(16).padStart(2, "0"))
    .join("")}`;
}

const AppointmentCard = ({
  appointment,
  staffColor,
  top,
  height,
  width = 100,
  leftOffset = 0,
  isOverlapping = false,
  overlapIndex = 0,
  totalOverlapping = 1,
  isDragging = false,
  onClick,
  onDragStart,
  onDragEnd,
}: AppointmentCardProps) => {
  const isCancelled = appointment.clientId === null;

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    // Store appointment data in dataTransfer
    e.dataTransfer.setData("appointmentId", appointment.id);
    e.dataTransfer.effectAllowed = "move";
    
    // Don't add opacity change - we'll show a custom preview
    
    if (onDragStart) {
      onDragStart(appointment, e);
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    e.stopPropagation();
    
    if (onDragEnd) {
      onDragEnd();
    }
  };

  const formatTime = (dateString: string) => {
    try {
      const date = parse(dateString, "dd/MM/yyyy, HH:mm", new Date());
      return date.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    } catch (error) {
      console.error("Error parsing date:", dateString);
      return "Invalid time";
    }
  };

  const formatTimeRange = (dateString: string, durationInMinutes: number) => {
    try {
      const startDate = parse(dateString, "dd/MM/yyyy, HH:mm", new Date());
      const validDuration = typeof durationInMinutes === 'number' && !isNaN(durationInMinutes) 
        ? durationInMinutes 
        : 0;
      
      const endDate = addMinutes(startDate, validDuration);
      const startTime = startDate.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      
      const endTime = endDate.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      
      return `${startTime} - ${endTime}`;
    } catch (error) {
      console.error("Error parsing date:", dateString, "duration:", durationInMinutes);
      return "Invalid time";
    }
  };

  const actualDurationMinutes = appointment.duration * 15;
  const isLargeCard = height >= 120;
  const isMediumCard = height >= 60;
  const isSmallCard = width <= 35;

  const handleClick = (event: React.MouseEvent) => {
    if (onClick) {
      event.stopPropagation();
      const rect = event.currentTarget.getBoundingClientRect();
      const position = {
        x: rect.right + 10,
        y: rect.top,
      };
      onClick(appointment, position);
    }
  };

  const useDarkSideBar = isLight(staffColor);
  const cardBgColor = isCancelled
    ? "#9CA3AF"
    : useDarkSideBar
      ? staffColor
      : lightenColor(staffColor, 0.15);
  const barColor = isCancelled
    ? "rgba(255,255,255,0.5)"
    : useDarkSideBar
      ? darkenColor(staffColor, 0.15)
      : staffColor;

  const getOverlapStyling = () => {
    if (!isOverlapping) return {};

    const isPrimary = overlapIndex === 0;

    if (isPrimary) {

      return {
        boxShadow: `0 3px 12px rgba(0,0,0,0.2), 0 1px 4px rgba(0,0,0,0.1)`,
        transform: `translateZ(0px)`,
        zIndex: 10,
      };
    } else {

      return {
        boxShadow: `0 4px 16px rgba(0,0,0,0.25), 0 2px 8px rgba(0,0,0,0.15), 0 0 0 2px rgba(255,255,255,0.3)`,
        transform: `translateZ(${overlapIndex * 3}px)`,
        zIndex: 20 + overlapIndex,
      };
    }
  };

  const getPositionStyles = () => {
    const baseStyles: React.CSSProperties = {
      top: `${top + 1}px`,
      height: `${height - 2}px`,
      backgroundColor: cardBgColor,
      opacity: isCancelled ? 0.7 : 1,
      ...getOverlapStyling(),
    };

    if (width < 100 || leftOffset > 0) {

      const marginAdjustment = isPrimary ? "4px" : "2px";
      return {
        ...baseStyles,
        left: `calc(${leftOffset}% + ${marginAdjustment})`,
        width: `calc(${width}% - ${marginAdjustment})`,
        marginRight: isPrimary ? "4px" : "2px",
      };
    } else {

      return {
        ...baseStyles,
        left: "4px",
        right: "4px",
      };
    }
  };

  const isPrimary = overlapIndex === 0;

  return (
    <div
      draggable={true}
      className={`absolute rounded-lg p-2 text-white overflow-hidden shadow-sm group cursor-pointer transition-all duration-200 ${
        isCancelled
          ? "hover:shadow-md hover:scale-[1.01]"
          : isPrimary
            ? "hover:shadow-xl hover:scale-[1.02]"
            : "hover:shadow-lg hover:scale-[1.05]"
      } ${isDragging ? "opacity-30" : "opacity-100"}`}
      style={getPositionStyles()}
      onClick={handleClick}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >

      <div
        className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-md"
        style={{ backgroundColor: barColor }}
      />

      {isCancelled && (
        <div className="absolute top-1 right-1 text-xs font-bold text-white/90 bg-black/20 px-2 py-0.5 rounded">
          C
        </div>
      )}

      {/* Time display in top left corner */}
      <div
        className={`absolute top-1 left-2 font-medium leading-tight ${
          isCancelled ? "text-white/70" : "text-white/90"
        } ${isSmallCard ? "text-[10px]" : "text-xs"}`}
      >
        {isSmallCard
          ? formatTime(appointment.startDate).replace(":", "")
          : formatTimeRange(appointment.startDate, appointment.durationInMinutes || appointment.duration * 15)}
      </div>

      {isOverlapping && totalOverlapping > 1 && (
        <>

          {overlapIndex > 0 && (
            <div className="absolute top-1 right-1 z-10">
              <div
                className="w-4 h-4 rounded-full border border-white/40 flex items-center justify-center text-white text-xs font-bold shadow-sm"
                style={{ backgroundColor: darkenColor(staffColor, 0.2) }}
                title={appointment.staffName}
              >
                {appointment.staffName?.charAt(0)?.toUpperCase() || "?"}
              </div>
            </div>
          )}

          {overlapIndex === 0 && (
            <div className="absolute top-1 right-1 z-10">
              <div className="flex items-center gap-1">

                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-white/20 border border-white/40"></div>
                  <div className="w-3 h-3 rounded-full bg-white/30 border border-white/40 -ml-1"></div>
                </div>
                <div className="text-xs font-bold text-white/80 bg-black/20 px-1.5 py-0.5 rounded">
                  +{totalOverlapping - 1}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <div
        className={`font-semibold leading-tight ${
          isCancelled ? "text-white/80" : "text-white"
        } ${
          isLargeCard
            ? "text-sm mb-2 mt-6"
            : isMediumCard
              ? "text-sm mb-1 mt-6"
              : "text-xs mb-1 mt-6"
        } ${isSmallCard ? "text-[10px]" : ""}`}
        title={isSmallCard ? appointment.treatmentName : undefined}
      >
        {isSmallCard
          ? appointment.treatmentName.length > 8
            ? appointment.treatmentName.substring(0, 8) + "..."
            : appointment.treatmentName
          : !isCancelled && appointment.clientName
            ? `${appointment.treatmentName} - ${appointment.clientName}`
            : isCancelled
              ? `${appointment.treatmentName} - by ${appointment.staffName}`
              : appointment.treatmentName}
      </div>

      {isLargeCard && (
        <div
          className={`text-xs mt-1 ${
            isCancelled ? "text-white/60" : "text-white/70"
          }`}
        >
          {actualDurationMinutes} min
        </div>
      )}

      <div
        className={`absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg ${
          isCancelled ? "from-white/5" : ""
        }`}
      />

      <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <div
          className={`w-2 h-2 rounded-full ${
            isCancelled ? "bg-white/30" : "bg-white/40"
          }`}
        ></div>
      </div>
    </div>
  );
};

export default AppointmentCard;
