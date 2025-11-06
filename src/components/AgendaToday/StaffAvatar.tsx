import React, { useMemo, useCallback } from "react";
import { StaffData } from "../../types/staff";

export type StaffAvatarProps = {
  staff: StaffData;
  isSelected: boolean;
  onToggle: (staffId: string) => void;
  isDisabled?: boolean;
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

export const StaffAvatar = React.memo<StaffAvatarProps>(
  ({ staff, isSelected, onToggle, isDisabled = false }) => {
    const bg = useMemo(() => {
      const base = staff.color || "#000000";
      return lightenColor(base, 0.5);
    }, [staff.color]);

    const handleClick = useCallback(() => {
      if (!isDisabled) onToggle(staff.id);
    }, [isDisabled, onToggle, staff.id]);

    const grayed = !isSelected || isDisabled;
    const style: React.CSSProperties = grayed
      ? {
          backgroundColor: "#E5E7EB",
          color: "#6B7280",
          opacity: 0.6,
        }
      : {
          backgroundColor: bg,
          color: staff.color,
        };

    const classes =
      "w-7 h-7 flex items-center justify-center rounded-full " +
      "font-semibold text-xs transition-transform hover:scale-105 " +
      (isDisabled ? "cursor-default" : "cursor-pointer");

    return (
      <div className={classes} style={style} onClick={handleClick}>
        {staff.name.charAt(0).toUpperCase()}
      </div>
    );
  },
  (prev, next) =>
    prev.isSelected === next.isSelected &&
    prev.isDisabled === next.isDisabled &&
    prev.staff.id === next.staff.id &&
    prev.staff.color === next.staff.color
);

export default StaffAvatar;
