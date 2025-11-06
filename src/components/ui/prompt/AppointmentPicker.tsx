import React, { useState } from "react";
import { motion } from "framer-motion";
import { useProfile } from "../../../hooks/queries/useProfileQuery";
import { useStaffAgenda } from "../../../hooks/queries/useAgendaQuery";
import { AppointmentData } from "../../../types/agenda";
import { StaffData } from "../../../types/staff";
import CreateForm from "../forms/CreateForm";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { 
  MagnifyingGlassIcon, 
  CalendarIcon,
  UserIcon,
  ClockIcon,
  CurrencyEuroIcon,
  ChatBubbleLeftIcon
} from "@heroicons/react/24/outline";

interface AppointmentPickerProps {
  open: boolean;
  onClose: () => void;
  onSelectAppointment: (appointment: AppointmentData) => void;
}

const AppointmentPicker: React.FC<AppointmentPickerProps> = ({
  open,
  onClose,
  onSelectAppointment,
}) => {
  const [selectedStaffId, setSelectedStaffId] = useState<string>("");
  const [appointments, setAppointments] = useState<AppointmentData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { data: profile } = useProfile();
  const salon = profile?.ownedSalon;
  const staffList: StaffData[] = salon?.staff || [];
  const { refetch: fetchStaffAgenda } = useStaffAgenda(selectedStaffId);

  dayjs.extend(customParseFormat);

  const handleSearch = async () => {
    if (!selectedStaffId) {
      alert("Please select a staff member first");
      return;
    }

    setIsLoading(true);
    try {
      const { data: agendaData } = await fetchStaffAgenda();
      if (agendaData?.appointments) {
        setAppointments(agendaData.appointments);
      } else {
        setAppointments([]);
      }
    } catch (error) {
      console.error("Error fetching appointments:", error);
      setAppointments([]);
    }
    setIsLoading(false);
  };

  const handleAppointmentSelect = (appointment: AppointmentData) => {
    onSelectAppointment(appointment);
    onClose();
  };

  const formatAppointmentDate = (startDate: string) => {
    try {
      let appointmentDate;
      
      if (startDate.includes(",")) {
        // Handle format like "31/12/2024, 14:30"
        appointmentDate = dayjs(startDate, "DD/MM/YYYY, HH:mm");
      } else {
        appointmentDate = dayjs(startDate);
      }

      return {
        date: appointmentDate.format('L'), // Localized date format
        time: appointmentDate.format('HH:mm'),
      };
    } catch (error) {
      console.warn("Error parsing appointment date:", startDate);
      return { date: "Invalid Date", time: "Invalid Time" };
    }
  };

  if (!open) return null;

  return (
    <CreateForm
      open={open}
      onClose={onClose}
      title="Select Appointment"
      subtitle="Choose an appointment to create a report for"
      icon={<CalendarIcon className="h-5 w-5 text-white" />}
      maxWidth="max-w-4xl"
    >
      <div className="flex flex-col h-[calc(90vh-180px)]">
        <div className="flex gap-4 mb-6">
          <div className="flex-1 space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <UserIcon className="h-4 w-4" />
              Staff Member
            </label>
            <div className="relative">
              <select
                className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-cal-orange focus:border-transparent appearance-none bg-white"
                value={selectedStaffId}
                onChange={(e) => setSelectedStaffId(e.target.value)}
              >
                <option value="">Choose a staff member...</option>
                {staffList.map((staff) => (
                  <option key={staff.id} value={staff.id}>
                    {staff.name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" clipRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleSearch}
              disabled={!selectedStaffId || isLoading}
              className="px-6 py-4 rounded-xl bg-cal-orange text-white font-medium hover:bg-cal-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <MagnifyingGlassIcon className="h-4 w-4" />
                  <span>Search</span>
                </>
              )}
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cal-orange mx-auto mb-4"></div>
                <div className="text-gray-600 font-medium">Loading appointments...</div>
              </div>
            </div>
          ) : appointments.length > 0 ? (
            <div className="space-y-4 px-1 py-1">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  Appointments ({appointments.length})
                </h3>
                <div className="text-sm text-gray-500">
                  Click on an appointment to select it
                </div>
              </div>
              {appointments.map((appointment) => {
                const { date, time } = formatAppointmentDate(appointment.startDate);
                const appointmentStaff = staffList.find(s => s.id === appointment.staffId);

                return (
                  <motion.div
                    key={appointment.id}
                    className="border border-gray-200 rounded-xl p-6 hover:bg-gray-50 cursor-pointer transition-all duration-200 hover:shadow-md hover:border-cal-orange/50"
                    onClick={() => handleAppointmentSelect(appointment)}
                    whileHover={{ scale: 1.005 }}
                    whileTap={{ scale: 0.995 }}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900 text-lg mb-3">
                          {appointment.treatmentName}
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-gray-600">
                              <UserIcon className="h-4 w-4 flex-shrink-0" />
                              <span>Client: {appointment.clientName || appointment.clientPhone || "Unknown"}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                              <UserIcon className="h-4 w-4 flex-shrink-0" />
                              <span>Staff: {appointment.staffName}</span>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-gray-600">
                              <CalendarIcon className="h-4 w-4 flex-shrink-0" />
                              <span>{date} at {time}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                              <ClockIcon className="h-4 w-4 flex-shrink-0" />
                              <span>{appointment.durationInMinutes} minutes</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600 mt-2">
                          <CurrencyEuroIcon className="h-4 w-4 flex-shrink-0" />
                          <span className="font-medium">€{appointment.price}</span>
                        </div>
                        {appointment.userComment && (
                          <div className="flex items-start gap-2 text-gray-500 mt-3 p-3 bg-gray-50 rounded-lg">
                            <ChatBubbleLeftIcon className="h-4 w-4 flex-shrink-0 mt-0.5" />
                            <span className="text-sm">{appointment.userComment}</span>
                          </div>
                        )}
                      </div>
                      <div className="ml-6 flex flex-col items-end gap-2">
                        <div className="flex flex-wrap gap-2 justify-end">
                          {appointment.paid && (
                            <span className="bg-green-100 text-green-800 text-xs px-3 py-1 rounded-full font-medium">
                              Paid
                            </span>
                          )}
                          {appointment.giftCard && (
                            <span className="bg-purple-100 text-purple-800 text-xs px-3 py-1 rounded-full font-medium">
                              Gift Card
                            </span>
                          )}
                          {appointment.wasDeal && (
                            <span className="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full font-medium">
                              Deal
                            </span>
                          )}
                          {appointment.clientNoShow && (
                            <span className="bg-red-100 text-red-800 text-xs px-3 py-1 rounded-full font-medium">
                              No Show
                            </span>
                          )}
                        </div>
                        {appointmentStaff && (
                          <div className="flex items-center gap-2 mt-2">
                            <div
                              className="w-5 h-5 rounded-full border-2 border-white shadow-sm"
                              style={{ backgroundColor: appointmentStaff.color }}
                              title={appointmentStaff.name}
                            />
                            <span className="text-xs text-gray-500">{appointmentStaff.name}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : selectedStaffId && !isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <CalendarIcon className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <div className="text-lg font-medium text-gray-600 mb-2">No appointments found</div>
                <div className="text-sm text-gray-500">
                  {staffList.find(s => s.id === selectedStaffId)?.name} has no appointments.
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <MagnifyingGlassIcon className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <div className="text-lg font-medium text-gray-600 mb-2">Ready to search</div>
                <div className="text-sm text-gray-500">
                  Select a staff member and click search to view appointments
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </CreateForm>
  );
};

export default AppointmentPicker;
