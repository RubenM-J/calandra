import { useMemo } from "react";
import { AppointmentData } from "../types/agenda";
import { OpeningHoursData } from "../types/openingHours";
import { formatTimeSlot, generateTimeSlots } from "../utils/generateTimeSlots";
import dayjs from "dayjs";

export function useTimeSlots(
  openingHours: OpeningHoursData[],
  incrementMinutes: number = 60
) {
  const today = dayjs().format('dddd');

  return useMemo(() => {
    const todaysOpening = openingHours.find(
      (o) => o.day.toLowerCase() === today.toLowerCase()
    );

    const isClosed = !todaysOpening;
    if (isClosed) {
      return {
        timeSlots: [],
        isClosed: true,
        today,
      };
    }

    const { openTime, closeTime } = todaysOpening;

    const timeSlots = generateTimeSlots(openTime, closeTime, incrementMinutes);

    return {
      timeSlots,
      isClosed: false,
      today,
    };
  }, [openingHours, incrementMinutes, today]);
}

export function mapAppointmentsToTimeSlots(
  appointments: AppointmentData[],
  timeSlots: { hour: number; minute: number }[]
) {
  const todayStr = dayjs().format('YYYY-MM-DD');

  return timeSlots.map((slot) => {
    const slotTime = formatTimeSlot(slot.hour, slot.minute);

    const matchingAppointments = appointments.filter((app) => {
      const appDate = dayjs(app.startDate);
      const appTimeStr = appDate.format('HH:mm');
      const appDateStr = appDate.format('YYYY-MM-DD');

      return appTimeStr === slotTime && appDateStr === todayStr;
    });

    return {
      slot,
      appointments: matchingAppointments,
    };
  });
}
