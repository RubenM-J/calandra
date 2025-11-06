import { CalendarIcon } from "@heroicons/react/24/outline";
import { format } from "date-fns";
import CreateForm from "../ui/forms/CreateForm";
import CreateAppointmentForm from "../AgendaToday/CreateAppointmentForm";

interface AppointmentCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date;
  selectedTime: { hour: number; minute: number; duration?: number };
}

const AppointmentCreateModal = ({
  isOpen,
  onClose,
  selectedDate,
  selectedTime,
}: AppointmentCreateModalProps) => {
  const formattedDate = format(selectedDate, "dd/MM/yyyy");
  const formattedTime = `${selectedTime.hour.toString().padStart(2, "0")}:${selectedTime.minute.toString().padStart(2, "0")}`;
  const initialDateTime = `${formattedDate}, ${formattedTime}`;
  
  const subtitle = selectedTime.duration && selectedTime.duration > 1
    ? `${format(selectedDate, "EEEE, MMMM do")} at ${formattedTime} (${selectedTime.duration * 15} minutes)`
    : `${format(selectedDate, "EEEE, MMMM do")} at ${formattedTime}`;
  
  return (
    <CreateForm
      open={isOpen}
      onClose={onClose}
      title="New Appointment"
      subtitle={subtitle}
      icon={<CalendarIcon className="h-6 w-6" />}
      maxWidth="max-w-2xl"
    >
      <CreateAppointmentForm 
        onClose={onClose} 
        initialValues={{
          startDate: initialDateTime,
          duration: selectedTime.duration,
        }}
      />
    </CreateForm>
  );
};

export default AppointmentCreateModal;