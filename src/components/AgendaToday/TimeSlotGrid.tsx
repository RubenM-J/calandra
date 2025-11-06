import { formatTimeSlot } from "../../utils/generateTimeSlots";
import { AppointmentData } from "../../types/agenda";
import { StaffData } from "../../types/staff";
import { TreatmentData } from "../../types/treatment";
import { useMemo } from "react";
import { AppointmentCard } from "./AppointmentCard";
import {
  calculateAppointmentDisplay,
  processAppointmentsForDisplay,
} from "../../utils/appointmentUtils";

type TimeSlotGridProps = {
  timeSlots: { hour: number; minute: number }[];
  incrementMinutes: number;
  isClosed: boolean;
  appointments: AppointmentData[];
  staffs: StaffData[];
  treatments: TreatmentData[];
  selectedAppointment?: AppointmentData | null;
  onAppointmentSelect?: (appointment: AppointmentData | null) => void;
};

export function TimeSlotGrid({
  timeSlots,
  incrementMinutes,
  isClosed,
  appointments,
  staffs,
  treatments,
  selectedAppointment,
  onAppointmentSelect,
}: TimeSlotGridProps) {
  if (isClosed) {
    return (
      <div className="text-center text-gray-500 text-xl opacity-50 my-10">
        Closed today
      </div>
    );
  }

  const processedAppointments = useMemo(
    () => processAppointmentsForDisplay(appointments, timeSlots),
    [appointments, timeSlots]
  );

  const slotHeight = 90;

  const handleAppointmentSelect = (appointment: AppointmentData) => {
    if (selectedAppointment?.id === appointment.id) {
      onAppointmentSelect?.(null);
    } else {
      onAppointmentSelect?.(appointment);
    }
  };

  return (
    <div className="space-y-0 relative hide-scrollbar">
      <div className="absolute top-0 left-0 right-0 bottom-0 z-0 hide-scrollbar">
        {timeSlots.map((slot) => (
          <div
            key={`grid-${slot.hour}-${slot.minute}`}
            className="relative"
            style={{
              height: `${slotHeight}px`,
            }}
          >
            <div className="absolute -top-1.5 left-0 pr-2 z-10 time-label bg-white">
              {formatTimeSlot(slot.hour, slot.minute)}
            </div>
            <div className="absolute top-0 right-0 h-px bg-[#D6D6D680] left-15" />
          </div>
        ))}
      </div>

      <div className="absolute top-0 left-16 right-0 bottom-0 z-10 pointer-events-none hide-scrollbar">
        {processedAppointments.map((item) => {
          const {
            appointment,
            startSlotIndex,
            endSlotIndex,
            column,
            totalColumns,
          } = item;

          if (startSlotIndex < 0 || endSlotIndex < 0) return null;

          const staff = staffs.find((s) => s.id === appointment.staffId);
          const treatment = treatments.find(
            (t) => t.id === appointment.treatmentId
          );

          const displayProps = calculateAppointmentDisplay(
            appointment,
            timeSlots,
            incrementMinutes,
            slotHeight,
            column,
            totalColumns
          );

          return (
            <div
              key={appointment.id}
              className="absolute pointer-events-auto pt-0.5 pb-0.5 hide-scrollbar"
              style={displayProps}
            >
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                staff={staff}
                treatment={treatment}
                className="h-full w-full"
                onAppointmentSelect={handleAppointmentSelect}
                isSelected={selectedAppointment?.id === appointment.id}
              />
            </div>
          );
        })}
      </div>

      {timeSlots.map((slot) => (
        <div
          key={`spacer-${slot.hour}-${slot.minute}`}
          className="invisible"
          style={{ height: `${slotHeight}px` }}
        />
      ))}
    </div>
  );
}
