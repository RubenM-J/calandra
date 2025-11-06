export interface TimeSlot {
  hour: number;
  minute: number;
}

const parseTime = (timeStr: string): TimeSlot => {
  const [hourStr, minuteStr] = timeStr.split(":");
  return {
    hour: parseInt(hourStr, 10),
    minute: parseInt(minuteStr, 10),
  };
};

export const formatTimeSlot = (hour: number, minute: number): string => {
  return `${hour.toString().padStart(2, "0")}:${minute
    .toString()
    .padStart(2, "0")}`;
};

export const generateTimeSlots = (
  openTime: string,
  closeTime: string,
  incrementMinutes: number = 60
): TimeSlot[] => {
  const start = parseTime(openTime);
  const end = parseTime(closeTime);

  const slots: TimeSlot[] = [];

  const totalStartMinutes = start.hour * 60 + start.minute;
  const totalEndMinutes = end.hour * 60 + end.minute;

  for (
    let minutes = totalStartMinutes;
    minutes <= totalEndMinutes;
    minutes += incrementMinutes
  ) {
    const hour = Math.floor(minutes / 60);
    const minute = minutes % 60;
    slots.push({ hour, minute });
  }

  return slots;
};

export const timeToMinutes = (timeStr: string) => {
  const [h, m] = timeStr.split(":").map(Number);

  return h * 60 + m;
};
