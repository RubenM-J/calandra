import React from "react";
import { useLanguage } from "../../../hooks/useTranslation";
import { AppointmentData } from "../../../types/agenda";

interface ChangeSelectedAppointmentProps {
  selectedAppointment: AppointmentData;
  onChangeClick: () => void;
  className?: string;
}

const ChangeSelectedAppointment: React.FC<ChangeSelectedAppointmentProps> = ({
  selectedAppointment,
  onChangeClick,
  className = ""
}) => {
  const { t } = useLanguage();

  return (
    <div className={`p-4 border border-gray-200 rounded-xl bg-gray-50 ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <div className="font-medium text-gray-900">
            {selectedAppointment.treatmentName}
          </div>
          <div className="text-sm text-gray-600 mt-1">
            {t("client")}: {selectedAppointment.clientName || selectedAppointment.clientPhone || "Unknown"}
          </div>
          <div className="text-sm text-gray-500">
            {selectedAppointment.startDate}
          </div>
        </div>
        <button
          type="button"
          className="text-cal-orange hover:text-cal-orange-700 font-medium text-sm"
          onClick={onChangeClick}
        >
          {t("change")}
        </button>
      </div>
    </div>
  );
};

export default ChangeSelectedAppointment;
