import dayjs from "dayjs";
import "dayjs/locale/en-gb";
import "dayjs/locale/fr";
import "dayjs/locale/nl";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import weekday from "dayjs/plugin/weekday";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { motion, AnimatePresence } from "framer-motion";
import { AppointmentData } from "../../types/agenda";
import { StaffData } from "../../types/staff";
import { useState } from "react";
import { useLanguage } from "../../hooks/useTranslation";

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
dayjs.extend(weekday);
dayjs.extend(customParseFormat);

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
dayjs.extend(weekday);

type CalendarView = "month" | "week" | "day";

type Props = {
  date: Date;
  setDate: (date: Date) => void;
  appointments: AppointmentData[];
  staffList: StaffData[];
  setCalendarView: (view: CalendarView) => void;
};

const localeMap = {
  en: 'en-gb',
  fr: 'fr',
  nl: 'nl',
};

const MonthView = ({
  date,
  setDate,
  appointments,
  staffList,
  setCalendarView,
}: Props) => {
  const { currentLanguage } = useLanguage();
  const baseLang = currentLanguage.split(/[-_]/)[0];
  const locale = localeMap[baseLang as keyof typeof localeMap] || 'en-gb';

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthStart = dayjs(date).startOf('month').toDate();
  const monthEnd = dayjs(date).endOf('month').toDate();
  const calendarStart = dayjs(monthStart).startOf('week').add(1, 'day').toDate(); // Monday start
  const calendarEnd = dayjs(monthEnd).endOf('week').add(1, 'day').toDate();

  const calendarDays = [];
  let currentDay = dayjs(calendarStart);
  const endDay = dayjs(calendarEnd);
  while (currentDay.isBefore(endDay) || currentDay.isSame(endDay, 'day')) {
    calendarDays.push(currentDay.toDate());
    currentDay = currentDay.add(1, 'day');
  }

  const parseAppointmentDate = (startDate: string) => {
    return dayjs(startDate, "DD/MM/YYYY, HH:mm").toDate();
  };

  const getAppointmentsForDay = (day: Date) => {
    return appointments.filter((apt) => {
      const aptDate = parseAppointmentDate(apt.startDate);
      return dayjs(aptDate).isSame(dayjs(day), 'day');
    });
  };

  const getStaffColor = (staffId: string) => {
    const staff = staffList.find((s) => s.id === staffId);
    return staff?.color || "#9CA3AF";
  };

  const handleDateClick = (clickedDate: Date) => {
    setSelectedDate(clickedDate);
    setDate(clickedDate);
    setCalendarView("day");
  };

  const formatTime = (startDate: string) => {
    const aptDate = parseAppointmentDate(startDate);
    return dayjs(aptDate).format("HH:mm");
  };

  const isCurrentMonth = (day: Date) => dayjs(day).isSame(dayjs(date), 'month');
  const isSelected = (day: Date) =>
    selectedDate && dayjs(day).isSame(dayjs(selectedDate), 'day');

  return (
    <div className="flex flex-col h-full bg-white">

      <div className="flex-1 px-4">

        <div className="grid grid-cols-7 gap-px mb-2">
          {Array.from({ length: 7 }, (_, i) => {
            const dayDate = dayjs().startOf('week').add(1, 'day').add(i, 'day'); // Monday start
            const dayName = dayDate.locale(locale).format("ddd");
            return (
              <div key={i} className="py-3 text-center">
                <span className="text-sm font-medium text-gray-500">
                  {dayName}
                </span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-7 gap-px bg-gray-200 rounded-lg overflow-hidden flex-1">
          <AnimatePresence mode="popLayout">
            {calendarDays.map((day, index) => {
              const dayAppointments = getAppointmentsForDay(day);
              const isToday_ = dayjs(day).isSame(dayjs(), 'day');
              const isCurrentMonth_ = isCurrentMonth(day);
              const isSelected_ = isSelected(day);

              const isTimeOff =
                dayjs(day).format("DD/MM") === "15/12" ||
                dayjs(day).format("DD/MM") === "16/12";

              return (
                <motion.div
                  key={day.toISOString()}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{
                    delay: index * 0.01,
                    type: "spring",
                    stiffness: 400,
                    damping: 25,
                  }}
                  className={`
                    min-h-[120px] bg-white p-2 cursor-pointer transition-all duration-200
                    hover:bg-gray-50 relative
                    ${!isCurrentMonth_ ? "text-gray-400" : "text-gray-900"}
                    ${isSelected_ ? "ring-2 ring-cal-orange ring-inset" : ""}
                  `}
                  onClick={() => handleDateClick(day)}
                >

                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`
                        text-sm font-medium
                        ${
                          isToday_
                            ? "w-6 h-6 bg-cal-orange text-white rounded-full flex items-center justify-center text-xs"
                            : ""
                        }
                      `}
                    >
                      {dayjs(day).format("D")}
                    </span>

                    {isToday_ && !isToday_ && (
                      <div className="w-2 h-2 bg-cal-orange rounded-full"></div>
                    )}
                  </div>

                  {isTimeOff && (
                    <div className="text-xs text-gray-500 font-medium mb-1">
                      Time off
                    </div>
                  )}

                  <div className="space-y-1">
                    {dayAppointments.slice(0, 4).map((apt, aptIndex) => {
                      const staffColor = getStaffColor(apt.staffId);
                      const isCancelled = apt.clientId === null;

                      return (
                        <motion.div
                          key={apt.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.01 + aptIndex * 0.05 }}
                          className={`
                            text-xs px-2 py-1 rounded-md truncate
                            ${
                              isCancelled
                                ? "bg-gray-200 text-gray-600"
                                : "text-white"
                            }
                          `}
                          style={{
                            backgroundColor: isCancelled
                              ? "#E5E7EB"
                              : staffColor,
                          }}
                          title={`${formatTime(apt.startDate)} - ${apt.treatmentName}`}
                        >
                          <div className="flex items-center space-x-1">
                            <span className="font-medium">
                              {formatTime(apt.startDate)}
                            </span>
                            <span>-</span>
                            <span className="truncate">
                              {apt.treatmentName}
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}

                    {dayAppointments.length > 4 && (
                      <div className="text-xs text-gray-500 font-medium px-2">
                        +{dayAppointments.length - 4} more
                      </div>
                    )}
                  </div>

                  <div className="absolute inset-0 bg-cal-orange/5 opacity-0 hover:opacity-100 transition-opacity duration-200 rounded-md" />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default MonthView;
