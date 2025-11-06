import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTreatments } from "../../hooks/queries/useTreatmentQuery";
import { useProfile } from "../../hooks/queries/useProfileQuery";
import { useClientsQuery } from "../../hooks/queries/useClientQuery";
import { useCreateAppointmentMutation } from "../../hooks/queries/useAppointmentQuery";
import { useLanguage } from "../../hooks/useTranslation";
import { useClientSearch } from "../../hooks/useClientSearch";
import CreateClientModal from "./CreateClientModal";
import { useClientDatabaseSearch } from "../../hooks/useClientDatabaseSearch";
import dayjs from "dayjs";

export type CreateAppointmentFormProps = {
  onClose: () => void;
  initialValues?: {
    startDate?: string;
    staffId?: string;
    duration?: number;
  };
};

//TODO: Quick add enkel treatment, tijd en klant
// full add alle parameters.
const CreateAppointmentForm = ({ onClose, initialValues }: CreateAppointmentFormProps) => {
  const { t } = useLanguage();
  const { data: profile } = useProfile();
  const salonId = profile?.ownedSalon.id || "";
  const availableStaff = profile?.ownedSalon.staff || [];
  const [showCreateClientModal, setShowCreateClientModal] = useState(false);

  const { data: treatments = [] } = useTreatments(salonId);
  const { data: clients = [] } = useClientsQuery(salonId);

  console.log("Clients data:", clients);
  console.log("Salon ID:", salonId);

  const queryClient = useQueryClient();
  const { mutate: createAppointment, isPending: isSubmitting } =
    useCreateAppointmentMutation();

  const databaseSearch = useClientDatabaseSearch();

  const [form, setForm] = useState({
    treatmentId: "",
    staffId: initialValues?.staffId || "",
    phoneNumber: "",
    startDate: initialValues?.startDate || "",
    duration: initialValues?.duration || 1,
    price: 0,
    userComment: "",
    paid: false,
    giftCard: false,
    wasDeal: false,
  });

  const handleChange = (field: keyof typeof form, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const addMinutesToTime = (time: string, minutesToAdd: number): string => {
    const [hour, minute] = time.split(":").map(Number);
    const updatedTime = dayjs().hour(hour).minute(minute).add(minutesToAdd, 'minutes');
    return updatedTime.format('HH:mm');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const [day, month, year] = form.startDate.split(", ")[0]?.split("/") ?? [];
    const dateFormatted = `${day}/${month}/${year}, ${form.startDate.split(", ")[1]}`;

    createAppointment(
      {
        data: {
          salonId,
          treatmentId: form.treatmentId,
          staffId: form.staffId,
          phoneNumber: form.phoneNumber,
          startDate: dateFormatted,
          duration: form.duration,
          price: form.price,
          userComment: form.userComment,
          paid: form.paid,
          giftCard: form.giftCard,
          wasDeal: form.wasDeal,
        },
        outsideHours: true,
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["appointments"] });
          onClose();
        },
      }
    );
  };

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
    initialSelectedId: form.phoneNumber,
    onClientSelect: (phoneNumber) => handleChange("phoneNumber", phoneNumber),
    databaseSearch,
    onCreateClient: () => {
      handleCreateClient();
      setShowCreateClientModal(true);
    },
  });

  const handleClientCreated = async () => {
    console.log("Client created in global database! Closing modal...");
    setShowCreateClientModal(false);
    databaseSearch.resetSearch();
    console.log(
      "Client creation complete - no need to refresh salon client list yet"
    );
  };

  console.log("Client search state:", {
    showOptions,
    filteredClientsCount: filteredClients.length,
    displayValue,
    formPhoneNumber: form.phoneNumber,
  });

  return (
    <div className="flex flex-1 flex-col">
      {showCreateClientModal && (
        <CreateClientModal
          open={showCreateClientModal}
          onClose={handleClientCreated}
          phoneNumber={searchTerm}
        />
      )}
      <div className="text-xl font-semibold mb-4">{t("new_appointment")}</div>
      <form onSubmit={handleSubmit} className="space-y-4">

        <div className="flex flex-row items-stretch rounded-xl overflow-hidden border border-gray-200 shadow-sm">

          <div className="relative flex-grow">
            <select
              value={form.treatmentId}
              onChange={(e) => {
                const id = e.target.value;
                const treatment = treatments.find((t) => t.id === id);
                if (treatment) {
                  handleChange("treatmentId", treatment.id);
                  handleChange("duration", treatment.duration);
                  handleChange("price", treatment.price);
                }
              }}
              className="appearance-none w-full h-full px-4 py-5 bg-white text-gray-800 font-medium focus:outline-none"
            >
              <option value="" disabled>
                {t("choose_treatment")}
              </option>
              {treatments.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                />
              </svg>
            </div>
          </div>

          <div className="w-px bg-gray-200"></div>

          <div className="flex flex-col items-center justify-between bg-gray-50 px-6 py-2 min-w-[120px]">

            <button
              type="button"
              onClick={() => handleChange("duration", form.duration + 1)}
              className="w-full text-gray-500 hover:text-blue-600 transition-colors focus:outline-none pt-1"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mx-auto"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            <div className="text-center font-medium text-gray-800 my-1">
              <span className="text-lg">{form.duration * 15}</span>
              <span className="text-sm text-gray-500 ml-1">min</span>
            </div>

            <button
              type="button"
              onClick={() =>
                form.duration > 1 && handleChange("duration", form.duration - 1)
              }
              disabled={form.duration <= 1}
              className="w-full text-gray-500 hover:text-blue-600 transition-colors focus:outline-none pb-1 disabled:text-gray-300 disabled:cursor-not-allowed"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mx-auto"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>

          <div className="w-px bg-gray-200"></div>

          <div className="relative flex-grow">
            <select
              value={form.staffId}
              onChange={(e) => handleChange("staffId", e.target.value)}
              className="appearance-none w-full h-full px-4 py-5 bg-white text-gray-800 font-medium focus:outline-none"
            >
              <option value="" disabled>
                {t("choose_staff")}
              </option>
              {availableStaff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="flex flex-row items-stretch rounded-xl overflow-hidden border border-gray-200 shadow-sm">

          <div className="relative flex-grow">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <input
              type="date"
              value={(() => {
                const dateStr = form.startDate.split(", ")[0];
                if (!dateStr) return "";
                const [d, m, y] = dateStr.split("/");
                return `${y}-${m}-${d}`;
              })()}
              onChange={(e) => {
                const raw = e.target.value;
                const [y, m, d] = raw.split("-");
                const dateStr = `${d}/${m}/${y}`;
                const time = form.startDate.split(", ")[1] || "";
                handleChange(
                  "startDate",
                  time ? `${dateStr}, ${time}` : dateStr
                );
              }}
              className="appearance-none w-full h-full pl-10 pr-4 py-5 bg-white text-gray-800 font-medium focus:outline-none"
            />
          </div>

          <div className="w-px bg-gray-200"></div>

          <div className="relative min-w-[140px]">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <input
              type="time"
              value={form.startDate.split(", ")[1] || ""}
              onChange={(e) => {
                const time = e.target.value;
                const date = form.startDate.split(", ")[0] || "";
                handleChange("startDate", date ? `${date}, ${time}` : time);
              }}
              className="appearance-none w-full h-full pl-10 pr-2 py-5 bg-white text-gray-800 font-medium focus:outline-none"
            />
          </div>

          <div className="w-px bg-gray-200"></div>

          <div className="flex items-center justify-center px-2 bg-gray-50">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-gray-400"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </div>

          <div className="w-px bg-gray-200"></div>

          <div className="relative min-w-[140px]">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <input
              readOnly
              type="text"
              value={
                form.startDate.split(", ")[1]
                  ? addMinutesToTime(
                      form.startDate.split(", ")[1],
                      form.duration * 15
                    )
                  : ""
              }
              className="appearance-none w-full h-full pl-10 pr-4 py-5 bg-gray-50 text-gray-800 font-medium focus:outline-none"
              placeholder={t("end_time")}
            />
          </div>
        </div>

        <div className="flex flex-row items-stretch rounded-xl border border-gray-200 shadow-sm">
          <div className="relative flex-grow">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z" />
              </svg>
            </div>

            <input
              ref={inputRef}
              type="text"
              value={displayValue}
              onChange={handleInputChange}
              onFocus={handleInputFocus}
              onBlur={handleInputBlur}
              placeholder={t("search_client")}
              className="appearance-none w-full h-full pl-10 pr-4 py-5 bg-white text-gray-800 font-medium focus:outline-none rounded-l-xl"
            />

            {showOptions && (
              <div
                ref={dropdownRef}
                className="absolute left-0 right-0 top-full mt-2 bg-white border border-gray-200 rounded-xl shadow-xl z-50 max-h-72 overflow-hidden animate-in fade-in-0 zoom-in-95 duration-200"
              >
                <div className="overflow-y-auto max-h-72">
                  {filteredClients.length > 0 ? (
                    <>

                      {filteredClients.length > 1 && (
                        <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 text-xs font-medium text-gray-500 uppercase tracking-wide">
                          {filteredClients.length} clients found
                        </div>
                      )}
                      {filteredClients.map((client, index) => (
                        <div
                          key={client.id}
                          onMouseDown={() => handleSelectClient(client)}
                          className={`px-4 py-3 hover:bg-blue-50 cursor-pointer transition-colors duration-150 flex items-center justify-between group ${
                            index !== filteredClients.length - 1
                              ? "border-b border-gray-100"
                              : ""
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 text-blue-600"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z" />
                              </svg>
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">
                                {client.firstName} {client.lastName}
                              </div>
                              <div className="text-sm text-gray-500">
                                {client.phoneNumber}
                              </div>
                            </div>
                          </div>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4 text-gray-400 group-hover:text-blue-600 transition-colors"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      ))}
                    </>
                  ) : showCreateOption ? (
                    <div
                      onMouseDown={() => {
                        handleCreateClient();
                        setShowCreateClientModal(true);
                      }}
                      className="px-4 py-4 hover:bg-green-50 cursor-pointer transition-colors duration-150 flex items-center space-x-3 group"
                    >
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center group-hover:bg-green-200 transition-colors">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4 text-green-600"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                      <div>
                        <div className="font-medium text-green-700 group-hover:text-green-800">
                          {t("create_new_client")}
                        </div>
                        <div className="text-sm text-green-600 group-hover:text-green-700">
                          Add to database
                        </div>
                      </div>
                    </div>
                  ) : databaseSearch.isDatabaseSearching ? (
                    <div className="px-4 py-6 flex items-center justify-center space-x-3">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                      <span className="text-gray-600 font-medium">
                        {t("searching")}...
                      </span>
                    </div>
                  ) : (
                    <div className="px-4 py-6 text-center">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6 text-gray-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                          />
                        </svg>
                      </div>
                      <div className="text-gray-500 font-medium">
                        {t("no_clients_found")}
                      </div>
                      <div className="text-sm text-gray-400 mt-1">
                        Try a different search term
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="w-px bg-gray-200"></div>

          {showSearchButton ? (
            <button
              type="button"
              onClick={handleDatabaseSearch}
              disabled={databaseSearch.isDatabaseSearching}
              className="flex items-center justify-center px-4 bg-white text-blue-600 font-medium hover:bg-blue-50 transition-colors rounded-r-xl disabled:opacity-50"
            >
              {databaseSearch.isDatabaseSearching ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                  {t("searching")}...
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 mr-2"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {t("search")}
                </>
              )}
            </button>
          ) : null}
        </div>

        <div className="flex flex-row items-stretch rounded-xl overflow-hidden border border-gray-200 shadow-sm">
          <div className="relative w-full">
            <div className="absolute left-3 top-3 w-5 h-5 text-gray-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <textarea
              value={form.userComment}
              onChange={(e) => handleChange("userComment", e.target.value)}
              placeholder={t("add_notes")}
              className="appearance-none w-full pl-10 pr-4 py-3 min-h-[100px] bg-white text-gray-800 font-medium focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-row items-stretch rounded-xl overflow-hidden border border-gray-200 shadow-sm">
          <div className="flex items-center justify-center px-6 py-3 bg-white">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                checked={form.paid}
                onChange={(e) => handleChange("paid", e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              {t("paid")}
            </label>
          </div>

          <div className="w-px bg-gray-200"></div>

          <div className="flex items-center justify-center px-6 py-3 bg-white">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                checked={form.giftCard}
                onChange={(e) => handleChange("giftCard", e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              {t("gift_card")}
            </label>
          </div>

          <div className="w-px bg-gray-200"></div>

          <div className="flex items-center justify-center px-6 py-3 bg-white">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                checked={form.wasDeal}
                onChange={(e) => handleChange("wasDeal", e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              {t("deal")}
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-gray-200 text-black"
          >
            {t("cancel")}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 rounded-md bg-cal-orange text-white disabled:opacity-60"
          >
            {isSubmitting ? t("adding") : t("add")}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateAppointmentForm;
