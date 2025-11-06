import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  XMarkIcon,
  CalendarIcon,
  ClockIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { StaffData } from "../../types/staff";
import { useProfile } from "../../hooks/queries/useProfileQuery";
import { useClientsQuery } from "../../hooks/queries/useClientQuery";
import { useClientSearch } from "../../hooks/useClientSearch";
import { useClientDatabaseSearch } from "../../hooks/useClientDatabaseSearch";
import CreateClientModal from "../AgendaToday/CreateClientModal";
import { useLanguage } from "../../hooks/useTranslation";

interface QuickAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  staffList: StaffData[];
}

const QuickAppointmentModal: React.FC<QuickAppointmentModalProps> = ({
  isOpen,
  onClose,
  staffList,
}) => {
  const { data: profile } = useProfile();
  const salonId = profile?.ownedSalon.id || "";
  const { data: clients = [] } = useClientsQuery(salonId);
  const databaseSearch = useClientDatabaseSearch();

  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [selectedStaff, setSelectedStaff] = useState<string>("");
  const [clientPhone, setClientPhone] = useState<string>("");
  const [selectedTreatment, setSelectedTreatment] = useState<string>("");
  const [duration, setDuration] = useState<number>(60);
  const [showCreateClientModal, setShowCreateClientModal] = useState(false);
  const { t } = useLanguage();

  const today = new Date().toISOString().split("T")[0];

  const timeSlots = [];
  for (let hour = 9; hour <= 18; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      const timeString = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
      timeSlots.push(timeString);
    }
  }

  const selectedStaffData = staffList.find(
    (staff) => staff.id === selectedStaff
  );
  const availableTreatments = selectedStaffData?.treatments || [];

  const {
    showOptions,
    filteredClients,
    inputRef,
    dropdownRef,
    handleSelectClient,
    handleInputFocus,
    handleInputBlur,
    handleInputChange,
    handleDatabaseSearch,
    displayValue,
    showSearchButton,
    showCreateOption,
    handleCreateClient,
    searchTerm,
  } = useClientSearch({
    clients,
    initialSelectedId: clientPhone,
    onClientSelect: (phoneNumber) => setClientPhone(phoneNumber),
    databaseSearch,
    onCreateClient: () => {
      handleCreateClient();
      setShowCreateClientModal(true);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    console.log({
      date: selectedDate,
      time: selectedTime,
      staff: selectedStaff,
      client: { phone: clientPhone },
      treatment: selectedTreatment,
      duration,
    });
    onClose();
  };

  const handleReset = () => {
    setSelectedDate("");
    setSelectedTime("");
    setSelectedStaff("");
    setClientPhone("");
    setSelectedTreatment("");
    setDuration(60);
    databaseSearch.resetSearch();
  };

  const handleClientCreated = async () => {
    console.log("Client created in global database! Closing modal...");
    setShowCreateClientModal(false);
    databaseSearch.resetSearch();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />

          <div className="flex min-h-full items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg"
            >

              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">
                  {t("new_appointment")}
                </h2>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <XMarkIcon className="h-5 w-5 text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <CalendarIcon className="h-4 w-4 inline mr-1" />
                      {t("date")}
                    </label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      min={today}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cal-orange focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <ClockIcon className="h-4 w-4 inline mr-1" />
                      {t("time")}
                    </label>
                    <select
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cal-orange focus:border-transparent"
                      required
                    >
                      <option value="">{t("choose_time")}</option>
                      {timeSlots.map((time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <UserIcon className="h-4 w-4 inline mr-1" />
                    {t("staff")}
                  </label>
                  <select
                    value={selectedStaff}
                    onChange={(e) => setSelectedStaff(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cal-orange focus:border-transparent"
                    required
                  >
                    <option value="">{t("choose_staff")}</option>
                    {staffList.map((staff) => (
                      <option key={staff.id} value={staff.id}>
                        {staff.name}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedStaff && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t("treatment")}
                    </label>
                    <select
                      value={selectedTreatment}
                      onChange={(e) => {
                        setSelectedTreatment(e.target.value);
                        const treatment = availableTreatments.find(
                          (t) => t.id === e.target.value
                        );
                        if (treatment) {
                          setDuration(treatment.duration);
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cal-orange focus:border-transparent"
                      required
                    >
                      <option value="">{t("choose_treatment")}</option>
                      {availableTreatments.map((treatment) => (
                        <option key={treatment.id} value={treatment.id}>
                          {treatment.name} - €{treatment.price} (
                          {treatment.duration} min)
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <UserIcon className="h-4 w-4 inline mr-1" />
                    {t("client")}
                  </label>
                  <div className="relative">
                    <div className="flex items-stretch rounded-lg border border-gray-300 overflow-hidden focus-within:ring-2 focus-within:ring-cal-orange focus-within:border-transparent">
                      <div className="relative flex-grow">
                        <input
                          ref={inputRef}
                          type="text"
                          value={displayValue}
                          onChange={handleInputChange}
                          onFocus={handleInputFocus}
                          onBlur={handleInputBlur}
                          placeholder="Zoek een klant..."
                          className="w-full px-3 py-2 border-0 focus:ring-0 focus:outline-none"
                          required
                        />
                      </div>

                      {showSearchButton && (
                        <>
                          <div className="w-px bg-gray-200"></div>
                          <button
                            type="button"
                            onClick={handleDatabaseSearch}
                            disabled={databaseSearch.isDatabaseSearching}
                            className="flex items-center justify-center px-3 bg-white text-cal-orange font-medium hover:bg-cal-orange/5 transition-colors disabled:opacity-50 text-sm"
                          >
                            {databaseSearch.isDatabaseSearching ? (
                              <>
                                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-cal-orange mr-1"></div>
                                Zoeken...
                              </>
                            ) : (
                              <>
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-3 w-3 mr-1"
                                  viewBox="0 0 20 20"
                                  fill="currentColor"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                                Zoek
                              </>
                            )}
                          </button>
                        </>
                      )}
                    </div>

                    {showOptions && (
                      <div
                        ref={dropdownRef}
                        className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-48 overflow-hidden"
                      >
                        <div className="overflow-y-auto max-h-48">
                          {filteredClients.length > 0 ? (
                            filteredClients.map((client, index) => (
                              <div
                                key={client.id}
                                onMouseDown={() => handleSelectClient(client)}
                                className={`px-3 py-2 hover:bg-cal-orange/10 cursor-pointer transition-colors duration-150 flex items-center space-x-2 ${
                                  index !== filteredClients.length - 1
                                    ? "border-b border-gray-100"
                                    : ""
                                }`}
                              >
                                <div className="w-6 h-6 bg-cal-orange/20 rounded-full flex items-center justify-center">
                                  <UserIcon className="h-3 w-3 text-cal-orange-700" />
                                </div>
                                <div>
                                  <div className="font-medium text-gray-900 text-sm">
                                    {client.firstName} {client.lastName}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {client.phoneNumber}
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : showCreateOption ? (
                            <div
                              onMouseDown={() => {
                                handleCreateClient();
                                setShowCreateClientModal(true);
                              }}
                              className="px-3 py-3 hover:bg-green-50 cursor-pointer transition-colors duration-150 flex items-center space-x-2"
                            >
                              <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                                <svg
                                  className="h-3 w-3 text-green-600"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </div>
                              <div>
                                <div className="font-medium text-green-700 text-sm">
                                  Nieuwe Klant Maken
                                </div>
                                <div className="text-xs text-green-600">
                                  Toevoegen aan database
                                </div>
                              </div>
                            </div>
                          ) : databaseSearch.isDatabaseSearching ? (
                            <div className="px-3 py-4 flex items-center justify-center space-x-2">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cal-orange"></div>
                              <span className="text-gray-600 font-medium text-sm">
                                Zoeken...
                              </span>
                            </div>
                          ) : (
                            <div className="px-3 py-4 text-center">
                              <div className="text-gray-500 font-medium text-sm">
                                Geen klanten gevonden
                              </div>
                              <div className="text-xs text-gray-400 mt-1">
                                Probeer een andere zoekterm
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                  >
                    Reset
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-cal-orange text-white hover:bg-cal-orange-700 rounded-lg font-medium transition-colors"
                  >
                    Afspraak Maken
                  </button>
                </div>
              </form>
            </motion.div>
          </div>

          {showCreateClientModal && (
            <CreateClientModal
              open={showCreateClientModal}
              onClose={handleClientCreated}
              phoneNumber={searchTerm}
            />
          )}
        </div>
      )}
    </AnimatePresence>
  );
};

export default QuickAppointmentModal;
