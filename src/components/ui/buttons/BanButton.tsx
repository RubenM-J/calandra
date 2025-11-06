import React, { useState } from "react";
import { useLanguage } from "../../../hooks/useTranslation";
import { NoSymbolIcon, CheckCircleIcon } from "@heroicons/react/24/solid";
import { Client } from "../../../types/client";
import ConfirmDelete from "../prompt/ConfirmDeleteModal";

interface BanButtonProps {
  client: Client;
  onBanClient?: (client: Client, reason: string) => void;
  onUnbanClient?: (client: Client) => void;
}

const BanButton: React.FC<BanButtonProps> = ({ client, onBanClient, onUnbanClient }) => {
  const { t } = useLanguage();
  const [banReason, setBanReason] = useState("");
  const [showConfirmBan, setShowConfirmBan] = useState(false);
  const [showConfirmUnban, setShowConfirmUnban] = useState(false);

  const handleBanClick = () => {
    setShowConfirmBan(true);
  };

  const handleConfirmBan = () => {
    if (!onBanClient) return;
    if (banReason.trim()) {
      onBanClient(client, banReason.trim());
    } else {
      onBanClient(client, t("default_ban_reason"));
    }
    setShowConfirmBan(false);
  };

  const handleUnbanClick = () => {
    setShowConfirmUnban(true);
  };

  const handleConfirmUnban = () => {
    if (!onUnbanClient) return;
    onUnbanClient(client);
    setShowConfirmUnban(false);
  };

  if (!onBanClient && !onUnbanClient) return null;

  return (
    <>
      <div className="pt-4 border-t border-gray-200">
        {('isBanned' in client && client.isBanned) ? (
          onUnbanClient && (
            <button
              onClick={handleUnbanClick}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
            >
              <CheckCircleIcon className="h-5 w-5" />
              <span>{t("unban_client")}</span>
            </button>
          )
        ) : (
          onBanClient && (
            <div className="space-y-3">
              <div>
                <label htmlFor="banReason" className="block text-sm font-medium text-gray-700 mb-1">
                  {t("ban_reason")}
                </label>
                <input
                  id="banReason"
                  type="text"
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  placeholder={t("enter_ban_reason")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 text-sm"
                />
              </div>
              <button
                onClick={handleBanClick}
                disabled={!onBanClient}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <NoSymbolIcon className="h-5 w-5" />
                <span>{t("ban_client")}</span>
              </button>
            </div>
          )
        )}
      </div>

      <ConfirmDelete
        isOpen={showConfirmBan}
        onClose={() => setShowConfirmBan(false)}
        onConfirm={handleConfirmBan}
        title="Confirm Ban Client"
        message={`Are you sure you want to ban this client? Reason: ${banReason.trim() || t("default_ban_reason")}`}
        deleteButtonText={t("ban_client")}
      />

      <ConfirmDelete
        isOpen={showConfirmUnban}
        onClose={() => setShowConfirmUnban(false)}
        onConfirm={handleConfirmUnban}
        title="Confirm Unban Client"
        message="Are you sure you want to unban this client?"
        deleteButtonText={t("unban_client")}
      />
    </>
  );
};

export default BanButton;
