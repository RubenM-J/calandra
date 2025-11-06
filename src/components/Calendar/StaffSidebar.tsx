import React, { useState } from "react";
import { StaffData } from "../../types/staff";
import { AppointmentData } from "../../types/agenda";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isToday,
  isSameMonth,
  isSameDay,
  isSameDay as isSameDayFns,
  Locale,
} from "date-fns";
import { enGB, fr, nl } from "date-fns/locale";
import {
  ChevronLeftIcon,
  ChevronRightIcon,

  ClockIcon,

} from "@heroicons/react/24/outline";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../../hooks/useTranslation";

interface StaffSidebarProps {
  staffList: StaffData[];
  activeStaffIds: string[];
  onStaffToggle: (staffId: string) => void;
  currentDate: Date;
  onDateChange: (date: Date) => void;
  appointments: AppointmentData[];
}

const localeMap: Record<string, Locale> = {
  en: enGB,
  fr: fr,
  nl: nl,
};

const StaffSidebar: React.FC<StaffSidebarProps> = ({
  staffList,
  activeStaffIds,
  onStaffToggle,
  currentDate,
  onDateChange,
  appointments,
}) => {
  const [miniCalendarDate, setMiniCalendarDate] = useState(new Date());

  const [isStaffSectionExpanded] = useState(true);
  const { currentLanguage, t } = useLanguage();
  const baseLang = currentLanguage.split(/[-_]/)[0];
  const locale = localeMap[baseLang] || enGB;

  const monthStart = startOfMonth(miniCalendarDate);
  const monthEnd = endOfMonth(miniCalendarDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  const handlePrevMonth = () => {
    setMiniCalendarDate(subMonths(miniCalendarDate, 1));
  };

  const handleNextMonth = () => {
    setMiniCalendarDate(addMonths(miniCalendarDate, 1));
  };

  const handleDateClick = (date: Date) => {
    onDateChange(date);
  };

  return (
    <div className="bg-white rounded-[28px] p-1 flex flex-col h-full overflow-hidden">

      <div className="border-b border-gray-100">
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="font-medium text-[16px] leading-[100%] tracking-[0.25px]">
              {t("overview_minicalendar")}
            </div>
            <div className="flex items-center">
              <button
                onClick={handlePrevMonth}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeftIcon className="h-4 w-4 text-gray-600" />
              </button>
              <span className="font-normal text-[14px] leading-[100%] tracking-[0.25px] text-[#777B8B]">
                {format(miniCalendarDate, "MMMM yyyy", { locale: locale })}
              </span>
              <button
                onClick={handleNextMonth}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRightIcon className="h-4 w-4 text-gray-600" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-7 gap-1">
              {["Ma", "Di", "Wo", "Do", "Vr", "Za", "Zo"].map((day) => (
                <div
                  key={day}
                  className="text-xs text-gray-500 text-center py-1 font-medium"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="bg-gray-100 rounded-2xl p-1">
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day, index) => {
                  const isCurrentMonth = isSameMonth(day, miniCalendarDate);
                  const isSelected = isSameDay(day, currentDate);
                  const isTodayDate = isToday(day);

                  const weekIndex = Math.floor(index / 7);
                  const todayWeekIndex = Math.floor(
                    calendarDays.findIndex((d) => isToday(d)) / 7
                  );
                  const isInCurrentWeek =
                    weekIndex === todayWeekIndex &&
                    calendarDays.some((d) => isToday(d));

                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => handleDateClick(day)}
                      className={`aspect-square text-xs rounded-lg transition-all duration-200 font-medium relative ${
                        isSelected
                          ? "bg-cal-orange text-white shadow-sm z-10"
                          : isInCurrentWeek
                            ? "bg-blue-100 text-gray-700 hover:bg-blue-200"
                            : isCurrentMonth
                              ? "text-gray-700 hover:bg-white"
                              : "text-gray-400 hover:bg-gray-50"
                      } ${
                        isTodayDate && !isSelected
                          ? "bg-blue-500 text-white"
                          : ""
                      }`}
                    >
                      {format(day, "d")}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-3">
            <button
              onClick={() => onDateChange(new Date())}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-cal-orange bg-cal-orange/10 hover:bg-cal-orange/20 rounded-lg transition-colors"
            >
              <ClockIcon className="h-4 w-4" />
              {t("today")}
            </button>
          </div>
        </div>
      </div>

      <div className="border-b border-gray-100">

        <AnimatePresence>
          {isStaffSectionExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 space-y-3 pt-4">

                <div className="space-y-3">
                  {staffList.map((staff) => {
                    const isActive = activeStaffIds.includes(staff.id);

                    const todaysAppointments = appointments.filter(
                      (appointment) => {
                        try {
                          // Parse appointment date from "dd/MM/yyyy, HH:mm" format
                          const [datePart] = appointment.startDate.split(", ");
                          const [day, month, year] = datePart.split("/");
                          const appointmentDate = new Date(
                            parseInt(year),
                            parseInt(month) - 1,
                            parseInt(day)
                          );
                          return (
                            appointment.staffId === staff.id &&
                            isSameDayFns(appointmentDate, currentDate)
                          );
                        } catch (error) {
                          console.warn(
                            "Error parsing appointment date:",
                            appointment.startDate
                          );
                          return false;
                        }
                      }
                    ).length;

                    return (
                      <div
                        key={staff.id}
                        className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl"
                      >

                        <button
                          onClick={() => onStaffToggle(staff.id)}
                          className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all duration-200 ${
                            isActive
                              ? "bg-cal-orange text-white"
                              : "bg-gray-300 hover:bg-gray-400"
                          }`}
                        >
                          {isActive && (
                            <svg
                              className="w-4 h-4"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-2">
                            <div
                              className={`font-medium text-sm truncate transition-colors duration-300 ${
                                isActive ? "text-gray-900" : "text-gray-400"
                              }`}
                            >
                              {staff.name}
                            </div>
                            <div
                              className={`text-xs font-medium transition-colors duration-300 ${
                                isActive ? "text-gray-500" : "text-gray-300"
                              }`}
                            >
                              {todaysAppointments}
                            </div>
                          </div>

                          <div className="w-full bg-gray-200 rounded-full h-2.5 shadow-inner">
                            <div
                              className="h-2.5 rounded-full transition-all duration-500 shadow-sm"
                              style={{
                                backgroundColor: isActive
                                  ? staff.color || "#f97316"
                                  : "transparent",
                                width: isActive ? "100%" : "0%",
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
};

export default StaffSidebar;
