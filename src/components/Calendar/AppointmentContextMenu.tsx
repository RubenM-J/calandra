import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppointmentData } from "../../types/agenda";
import { parse, format } from "date-fns";
import {
  XMarkIcon,
  CalendarIcon,
  ClockIcon,
  UserIcon,
  CreditCardIcon,
  DocumentTextIcon,
  PhoneIcon,
  ExclamationTriangleIcon,
  TrashIcon,
  TagIcon,
} from "@heroicons/react/24/outline";
import {
  useCancelAppointmentMutation,
  useDeleteAppointmentMutation,
} from "../../hooks/queries/useAppointmentQuery";

interface AppointmentContextMenuProps {
  appointment: AppointmentData | null;
  staffColor: string;
  position: { x: number; y: number };
  onClose: () => void;
  onSaveNotes?: (appointmentId: string, notes: string) => void;
}

const AppointmentContextMenu = ({
  appointment,
  staffColor,
  position,
  onClose,
  onSaveNotes,
}: AppointmentContextMenuProps) => {
  const [notes, setNotes] = useState(appointment?.userComment || "");
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { mutate: cancelAppointment, isPending: isCancelling } =
    useCancelAppointmentMutation();
  const { mutate: deleteAppointment, isPending: isDeleting } =
    useDeleteAppointmentMutation();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        textareaRef.current.scrollHeight + "px";
    }
  }, [notes, isEditingNotes]);

  const isCancelled = appointment?.clientId === null;

  if (!appointment) return null;

  const formatAppointmentDate = (dateString: string) => {
    try {
      const date = parse(dateString, "dd/MM/yyyy, HH:mm", new Date());
      return {
        date: format(date, "EEEE, MMMM do, yyyy"),
        time: format(date, "HH:mm"),
        timeWith12h: format(date, "h:mm a"),
      };
    } catch (error) {
      return {
        date: "Invalid date",
        time: "Invalid time",
        timeWith12h: "Invalid time",
      };
    }
  };

  const handleSaveNotes = () => {
    if (onSaveNotes) {
      onSaveNotes(appointment.id, notes);
    }
    setIsEditingNotes(false);
  };

  const handleCancelNotes = () => {
    setNotes(appointment.userComment || "");
    setIsEditingNotes(false);
  };

  const handleCancelAppointment = () => {
    if (appointment) {
      cancelAppointment(appointment.id, {
        onSuccess: () => {
          onClose();
        },
      });
    }
  };

  const handleShowCancelConfirm = () => {
    setShowCancelConfirm(true);
  };

  const handleHideCancelConfirm = () => {
    setShowCancelConfirm(false);
  };

  const handleDeleteAppointment = () => {
    if (appointment) {
      deleteAppointment(appointment.id, {
        onSuccess: () => {
          onClose();
        },
      });
    }
  };

  const handleShowDeleteConfirm = () => {
    setShowDeleteConfirm(true);
  };

  const handleHideDeleteConfirm = () => {
    setShowDeleteConfirm(false);
  };

  const handleMakeDeal = () => {
    console.log("Making deal for appointment:", appointment?.id);

  };

  const { date, time, timeWith12h } = formatAppointmentDate(
    appointment.startDate
  );
  const actualDurationMinutes = appointment.duration * 15;
  const durationHours = Math.floor(actualDurationMinutes / 60);
  const durationMins = actualDurationMinutes % 60;
  const durationText =
    durationHours > 0
      ? `${durationHours}h ${durationMins > 0 ? `${durationMins}m` : ""}`
      : `${durationMins}m`;

  const adjustPosition = () => {
    const menuWidth = 380;
    const menuHeight = 500;
    const padding = 16;

    let x = position.x;
    let y = position.y;

    if (x + menuWidth + padding > window.innerWidth) {
      x = window.innerWidth - menuWidth - padding;
    }
    if (x < padding) {
      x = padding;
    }

    if (y + menuHeight + padding > window.innerHeight) {
      y = window.innerHeight - menuHeight - padding;
    }
    if (y < padding) {
      y = padding;
    }

    return { x, y };
  };

  const adjustedPosition = adjustPosition();

  return (
    <AnimatePresence>
      <motion.div
        ref={menuRef}
        className="fixed z-50 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden"
        style={{
          left: adjustedPosition.x,
          top: adjustedPosition.y,
          width: "380px",
          maxHeight: "500px",
        }}
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 10 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
      >

        <div
          className="px-6 py-4 text-white relative overflow-hidden"
          style={{ backgroundColor: isCancelled ? "#9CA3AF" : staffColor }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent" />
          <div className="relative z-10 flex items-start justify-between">
            <div>
              {isCancelled && (
                <div className="text-xs font-bold bg-black/20 px-2 py-1 rounded mb-2 inline-block">
                  CANCELLED APPOINTMENT
                </div>
              )}
              <h3 className="text-lg font-bold mb-1 leading-tight">
                {appointment.treatmentName}
              </h3>
              <p className="text-white/80 text-sm">
                with {appointment.staffName}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-white/20 rounded-lg transition-colors"
            >
              <XMarkIcon className="h-5 w-5 text-white" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4 max-h-96 overflow-y-auto">

          <div className="flex items-start gap-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <CalendarIcon className="h-5 w-5 text-gray-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">{date}</p>
              <p className="text-sm text-gray-600">
                {time} ({timeWith12h})
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <ClockIcon className="h-5 w-5 text-gray-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Duration</p>
              <p className="text-sm text-gray-600">{durationText}</p>
            </div>
          </div>

          {!isCancelled && appointment.clientName && (
            <div className="flex items-start gap-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <UserIcon className="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  {appointment.clientName}
                </p>
                {appointment.clientPhone && (
                  <div className="flex items-center gap-2 mt-1">
                    <PhoneIcon className="h-4 w-4 text-gray-500" />
                    <p className="text-sm text-gray-600">
                      {appointment.clientPhone}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex items-start gap-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <CreditCardIcon className="h-5 w-5 text-gray-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">
                €{appointment.price.toFixed(2)}
              </p>
              {!isCancelled && (
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      appointment.paid
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {appointment.paid ? "Paid" : "Pending"}
                  </span>
                  {appointment.giftCard && (
                    <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700">
                      Gift Card
                    </span>
                  )}
                  {appointment.wasDeal && (
                    <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
                      Deal
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {!isCancelled && (
            <div className="flex items-start gap-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <DocumentTextIcon className="h-5 w-5 text-gray-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-gray-900">Notes</p>
                  {!isEditingNotes && (
                    <button
                      onClick={() => setIsEditingNotes(true)}
                      className="text-xs text-blue-600 hover:text-blue-700 px-2 py-1 rounded"
                    >
                      {notes ? "Edit" : "Add notes"}
                    </button>
                  )}
                </div>

                {isEditingNotes ? (
                  <div className="space-y-2">
                    <textarea
                      ref={textareaRef}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add notes about this appointment..."
                      className="w-full p-3 text-sm border border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handleSaveNotes}
                        className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancelNotes}
                        className="px-3 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {notes || "No notes added yet..."}
                  </p>
                )}
              </div>
            </div>
          )}

          {appointment.createdDate && (
            <div className="pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500">
                Appointment created:{" "}
                {format(
                  new Date(appointment.createdDate),
                  "MMM d, yyyy 'at' h:mm a"
                )}
              </p>
            </div>
          )}

          {isCancelled ? (
            <div className="pt-4 border-t border-gray-200 space-y-3">
              <p className="text-sm text-gray-600 mb-4">
                This appointment has been cancelled. You can completely delete
                it or convert it to a deal.
              </p>

              <button
                onClick={handleMakeDeal}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
              >
                <TagIcon className="h-4 w-4" />
                Convert to Deal
              </button>

              {showDeleteConfirm ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-red-900 mb-1">
                        Delete Permanently?
                      </p>
                      <p className="text-sm text-red-700 leading-relaxed">
                        This will permanently delete the appointment from the
                        system. This action cannot be undone.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-11">
                    <button
                      onClick={handleDeleteAppointment}
                      disabled={isDeleting}
                      className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isDeleting ? "Deleting..." : "Yes, Delete"}
                    </button>
                    <button
                      onClick={handleHideDeleteConfirm}
                      className="px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleShowDeleteConfirm}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <TrashIcon className="h-4 w-4" />
                  Delete Permanently
                </button>
              )}
            </div>
          ) : (

            <div className="pt-4 border-t border-red-100">
              {showCancelConfirm ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-red-900 mb-1">
                        Cancel Appointment?
                      </p>
                      <p className="text-sm text-red-700 leading-relaxed">
                        This will cancel the appointment but keep it in the
                        system. The client will need to be notified separately.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-11">
                    <button
                      onClick={handleCancelAppointment}
                      disabled={isCancelling}
                      className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isCancelling ? "Cancelling..." : "Yes, Cancel"}
                    </button>
                    <button
                      onClick={handleHideCancelConfirm}
                      className="px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Keep Appointment
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleShowCancelConfirm}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <ExclamationTriangleIcon className="h-4 w-4" />
                  Cancel Appointment
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AppointmentContextMenu;
