import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);

export function parseAppointmentDate(dateString: string): dayjs.Dayjs {
  if (dateString.includes(",")) {
    // Handle format like "31/12/2024, 14:30"
    return dayjs(dateString, "DD/MM/YYYY, HH:mm");
  }
  
  return dayjs(dateString);
}

export function formatTimeFromDate(date: dayjs.Dayjs | Date): string {
  const dayjsDate = dayjs(date);
  return dayjsDate.format("HH:mm");
}

export function isSameDay(date1: dayjs.Dayjs | Date, date2: dayjs.Dayjs | Date): boolean {
  return dayjs(date1).isSame(dayjs(date2), 'day');
}
