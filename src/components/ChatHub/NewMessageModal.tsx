import React, { useState } from "react";
import { useLanguage } from "../../hooks/useTranslation";
import { useProfile } from "../../hooks/queries/useProfileQuery";
import { useClientsQuery } from "../../hooks/queries/useClientQuery";
import { Client, useClientSearch } from "../../hooks/useClientSearch";
import CreateClientModal from "../AgendaToday/CreateClientModal";
import { useClientDatabaseSearch } from "../../hooks/useClientDatabaseSearch";
import CreateForm from "../ui/forms/CreateForm";
import { ChatBubbleLeftRightIcon } from "@heroicons/react/24/outline";
import SubmitButton from "../ui/buttons/SubmitButton";
import FormWrapper from "../ui/wrappers/FormWrapper";

export type NewMessageModalProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (clientId: string, message: string) => void;
  isSubmitting?: boolean;
};

const NewMessageModal = ({ open, onClose, onSubmit, isSubmitting = false }: NewMessageModalProps) => {
  const { t } = useLanguage();
  const { data: profile } = useProfile();
  const salonId = profile?.ownedSalon.id || "";
  const { data: clients = [] } = useClientsQuery(salonId);
  const [showCreateClientModal, setShowCreateClientModal] = useState(false);
  const databaseSearch = useClientDatabaseSearch();

  const [form, setForm] = useState({
    clientId: "",
    salonId: "",
    message: "",
    phoneNumber: ""
  });

  const handleChange = (field: keyof typeof form, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form.clientId, form.message);
  };

  const handleClose = () => {
    setForm({
      clientId: "",
      salonId: "",
      message: "",
      phoneNumber: ""
    });
    onClose();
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

  function handleSelectedClient(client: Client) {
    setForm((prev) => ({ ...prev, clientId: client.id }));
    handleSelectClient(client);
  }

  const handleClientCreated = async () => {
    console.log("Client created in global database! Closing modal...");
    setShowCreateClientModal(false);
    databaseSearch.resetSearch();
    console.log(
      "Client creation complete - no need to refresh salon client list yet"
    );
  };

  return (
    <>
      <CreateForm
        open={open}
        onClose={handleClose}
        title={t("new_chat")}
        subtitle="Start a new conversation with a client"
        icon={<ChatBubbleLeftRightIcon />}
        maxWidth="max-w-lg"
      >
        <FormWrapper onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {t("select_client")}
            </label>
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
                  className="appearance-none w-full h-full pl-10 pr-4 py-3 bg-white text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-cal-orange focus:border-transparent rounded-l-xl"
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
                              onMouseDown={() => handleSelectedClient(client)}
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
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {t("message")}
            </label>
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
                  value={form.message}
                  onChange={(e) => handleChange("message", e.target.value)}
                  placeholder={t("message")}
                  className="appearance-none w-full pl-10 pr-4 py-3 min-h-[100px] bg-white text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-cal-orange focus:border-transparent rounded-xl"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-2 rounded-lg bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-colors"
            >
              {t("cancel")}
            </button>
            <SubmitButton text={isSubmitting ? t("sending") : t("send")} />
          </div>
        </FormWrapper>
      </CreateForm>

      {showCreateClientModal && (
        <CreateClientModal
          open={showCreateClientModal}
          onClose={handleClientCreated}
          phoneNumber={searchTerm}
        />
      )}
    </>
  );
};

export default NewMessageModal;
