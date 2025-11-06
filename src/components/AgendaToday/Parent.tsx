import { useLanguage } from "../../hooks/useTranslation";
import { Link } from "@tanstack/react-router";
import { ChevronRightIcon } from "@heroicons/react/24/outline";
import { OwnedSalonData } from "../../types/salon";
import { TreatmentData } from "../../types/treatment";
import { StaffAvatar } from "./StaffAvatar";
import { useCallback, useMemo, useState, useEffect } from "react";
import { parseAppointmentDate, isSameDay } from "../../utils/dataUtils";
import { TimeSlotGrid } from "./TimeSlotGrid";
import { useTimeSlots } from "../../hooks/useTimeSlots";
import { AppointmentData } from "../../types/agenda";
import AddButton from "../ui/buttons/AddButton";
import dayjs from "dayjs";

type ParentProps = {
  salon: OwnedSalonData;
  appointments: AppointmentData[];
  treatments: TreatmentData[];
  onAdd: () => void;
};

const Parent = ({ salon, appointments, onAdd, treatments }: ParentProps) => {
  const { t } = useLanguage();
  const hasMultipleStaff = salon.staff.length > 1;

  const todayAppointments = useMemo(() => {
    const today = dayjs().toDate();
    return appointments.filter((app) => {
      try {
        return isSameDay(parseAppointmentDate(app.startDate), today);
      } catch {
        return false;
      }
    });
  }, [appointments]);

  const staffWithAppointments = useMemo(
    () => new Set(todayAppointments.map((a) => a.staffId)),
    [todayAppointments]
  );

  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(salon.staff.map((staff) => staff.id))
  );

  useEffect(() => {
    setSelectedIds(
      new Set(
        salon.staff
          .filter((staff) => staffWithAppointments.has(staff.id))
          .map((staff) => staff.id)
      )
    );
  }, [staffWithAppointments, salon.staff]);

  const toggleStaff = useCallback(
    (id: string) => {
      if (!hasMultipleStaff) return;
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.has(id) ? next.delete(id) : next.add(id);
        return next;
      });
    },
    [hasMultipleStaff]
  );

  const activeIds = hasMultipleStaff
    ? selectedIds
    : new Set(salon.staff.map((staff) => staff.id));

  const visibleAppointments = useMemo(
    () => todayAppointments.filter((app) => activeIds.has(app.staffId)),
    [todayAppointments, activeIds]
  );

  const { timeSlots, isClosed } = useTimeSlots(salon.openingHours, 60);

  return (
    <section className="flex flex-col flex-1 comp-base gap-[18px]">
      <div className="flex flex-row justify-between items-center">
        <span className="comp-title">{t("TodaysPlannings")}</span>

        <Link
          to="/calendar"
          className="inline-flex items-center gap-1 font-poppins font-medium text-xs leading-none tracking-normal text-neutral-500 hover:text-neutral-700 transition-colors"
        >
          {t("Calendar")}
          <ChevronRightIcon className="h-3 w-3 stroke-[3]" />
        </Link>
      </div>

      <div className="flex flex-row justify-between items-center">
        {hasMultipleStaff && (
          <div className="flex items-center gap-1">
            {salon.staff.map((staff) => (
              <StaffAvatar
                key={staff.id}
                staff={staff}
                isSelected={selectedIds.has(staff.id)}
                isDisabled={!staffWithAppointments.has(staff.id)}
                onToggle={toggleStaff}
              />
            ))}
          </div>
        )}

        <div className="relative inline-block">
          <AddButton
            onClick={onAdd}
            text={t("Add")}
          />
        </div>
      </div>

      <div className="mt-8 overflow-y-auto hide-scrollbar pt-4">
        <TimeSlotGrid
          appointments={visibleAppointments}
          timeSlots={timeSlots}
          incrementMinutes={60}
          isClosed={isClosed}
          staffs={salon.staff}
          treatments={treatments}
        />
      </div>
    </section>
  );
};

export default Parent;
