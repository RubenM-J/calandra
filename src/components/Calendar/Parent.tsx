import { useState, useMemo } from "react";
import CalendarViewButton, { CalendarView } from "./CalendarViewButton2";
import dayjs from "dayjs";
import "dayjs/locale/nl";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import MonthView from "./MonthView";
import WeekView from "./WeekView";
import DayView from "./DayView";
import StaffSidebar from "./StaffSidebar";
import { OwnedSalonData } from "../../types/salon";
import { useAllAppointments } from "../../hooks/queries/useAgendaQuery";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../../hooks/useTranslation";

type ParentProps = {
  salon: OwnedSalonData;
};

const Parent = ({ salon }: ParentProps) => {
  const [calendarView, setCalendarView] = useState<CalendarView>("week");
  const [date, setDate] = useState<Date>(new Date());
  const [isHeaderCollapsed] = useState(false);
  const { t } = useLanguage();

  const [activeStaffIds, setActiveStaffIds] = useState<string[]>(
    salon.staff.map((s) => s.id)
  );

  const { appointments } = useAllAppointments(salon.staff.map((s) => s.id));

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) =>
      activeStaffIds.includes(appointment.staffId)
    );
  }, [appointments, activeStaffIds]);

  const handleStaffToggle = (staffId: string) => {
    setActiveStaffIds((prev) => {
      if (prev.includes(staffId)) {
        return prev.filter((id) => id !== staffId);
      } else {
        return [...prev, staffId];
      }
    });
  };

  const getShortMonthName = (date: Date) => {
    const monthIndex = date.getMonth();
    const monthKeys = [
      'january_short', 'february_short', 'march_short', 'april_short', 
      'may_short', 'june_short', 'july_short', 'august_short',
      'september_short', 'october_short', 'november_short', 'december_short'
    ];
    return t(monthKeys[monthIndex] as any);
  };

  const currentMonthYear = date
    ? dayjs(date).locale('nl').format("MMMM, YYYY").replace(/^./, (char: string) =>
        char.toUpperCase()
      )
    : "";

  const currentMonthYearShort = date
    ? `${getShortMonthName(date)} ${dayjs(date).format("YYYY")}`
    : "";

  const handlePrev = () => {
    switch (calendarView) {
      case "month":
        setDate(dayjs(date).subtract(1, 'month').toDate());
        break;
      case "week":
        setDate(dayjs(date).subtract(1, 'week').toDate());
        break;
      case "day":
        setDate(dayjs(date).subtract(1, 'day').toDate());
        break;
    }
  };

  const handleNext = () => {
    switch (calendarView) {
      case "month":
        setDate(dayjs(date).add(1, 'month').toDate());
        break;
      case "week":
        setDate(dayjs(date).add(1, 'week').toDate());
        break;
      case "day":
        setDate(dayjs(date).add(1, 'day').toDate());
        break;
    }
  };

  const handleToday = () => {
    setDate(new Date());
  };

  const viewMap: Record<CalendarView, React.JSX.Element> = {
    month: (
      <MonthView
        date={date}
        setDate={setDate}
        appointments={filteredAppointments}
        staffList={salon.staff}
        setCalendarView={setCalendarView}
      />
    ),
    week: (
      <WeekView
        date={date}
        setDate={setDate}
        appointments={filteredAppointments}
        staffList={salon.staff}
        openingHours={salon.openingHours}
      />
    ),
    day: (
      <DayView
        date={date}
        setDate={setDate}
        appointments={filteredAppointments}
        staffList={salon.staff}
        openingHours={salon.openingHours}
      />
    ),
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 h-full overflow-hidden gap-4">
      <div className="hidden lg:block lg:col-span-2">
        <StaffSidebar
          staffList={salon.staff}
          activeStaffIds={activeStaffIds}
          onStaffToggle={handleStaffToggle}
          currentDate={date}
          onDateChange={setDate}
          appointments={filteredAppointments}
        />
      </div>

      <div className="relative lg:col-span-10 bg-white rounded-[28px] p-3 flex flex-col h-full overflow-hidden">
        <AnimatePresence>
          {!isHeaderCollapsed && (
            <motion.div
              className="flex flex-row justify-between items-center"
              initial={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <button
                    onClick={handlePrev}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <ChevronLeftIcon className="h-5 w-5 text-gray-600" />
                  </button>
                  <span className="font-poppins font-normal text-[24px] leading-[100%] tracking-[0.188px]">
                    <span className="sm:hidden">{currentMonthYearShort}</span>
                    <span className="hidden sm:inline">{currentMonthYear}</span>
                  </span>
                  <button
                    onClick={handleNext}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <ChevronRightIcon className="h-5 w-5 text-gray-600" />
                  </button>
                </div>
                <button
                  onClick={handleToday}
                  className="px-3 py-1 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Today
                </button>
              </div>

              <CalendarViewButton
                value={calendarView}
                onChange={setCalendarView}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          className="bg-white flex-1 rounded-[16px] overflow-hidden h-full"
          layout
          transition={{ duration: 0.3 }}
          style={{
            marginTop: isHeaderCollapsed ? 0 : 10,
          }}
        >
          {viewMap[calendarView]}
        </motion.div>
      </div>
    </section>
  );
};

export default Parent;
