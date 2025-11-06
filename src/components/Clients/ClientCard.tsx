import React from "react";
import { UserIcon, BookmarkIcon } from "@heroicons/react/24/outline";
import { SalonClientsTopEarnerData } from "../../hooks/queries/useClientQuery";
import { useLanguage } from "../../hooks/useTranslation";
import { Client } from "../../types/client";

interface ClientCardProps {
  client: Client;
  onSelect?: (client: Client) => void;
}

const ClientCard: React.FC<ClientCardProps> = ({ client, onSelect }) => {
  const { t } = useLanguage();
  
  const c = client as any;
  
  const displayName =
    (c.name as string) ||
    `${c.firstName || ""} ${c.lastName || ""}`.trim() ||
    "—";
  const phone = c.phoneNumber || "-";
  const email = c.email || "-";
  const firstVisit = c.firstVisit || null;
  const lastVisit = c.lastVisit || null;
  const days = c.daysSinceLastVisit;
  const visitCount = (c as SalonClientsTopEarnerData).visitCount;
  const totalSpent = (c as SalonClientsTopEarnerData).totalSpent;

  const isBanned = !!((c as any).isBanned === true);

  const handleClick = () => {
    if (onSelect) {
      onSelect(client);
    }
  };

  const key = (c as any).clientId ?? (c as any).id ?? displayName;

  return (
    <div
      key={key}
      onClick={handleClick}
      className="relative cursor-pointer transition transform active:scale-95 duration-100 ease-in-out hover:scale-105 p-3 mb-3 w-full min-h-[88px] box-border"
      style={{
        background: "#EBEBEB",
        borderRadius: 16,
        border: "1px solid #D6D6D6",
        overflow: "hidden",
      }}
    >
      {isBanned && (
        <div className="absolute right-2 top-2 flex items-center justify-center">
          <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center shadow-md">
            <BookmarkIcon className="h-2.5 w-2.5 text-white" />
          </div>
        </div>
      )}

      {totalSpent != null && (
        <div className="absolute right-2 bottom-2">
          <span className="text-[10px] text-cal-orange bg-white/80 px-1.5 py-0.5 rounded-full shadow-sm font-medium">
            €{totalSpent.toFixed(2)}
          </span>
        </div>
      )}

      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <div className="w-10 h-10 rounded-full bg-white/60 flex items-center justify-center shadow-sm">
            <UserIcon className="h-5 w-5 text-gray-600" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-sm text-gray-900 mb-1 truncate">{displayName}</h4>
          
          <div className="text-xs text-gray-700 mb-2">
            <div className="truncate">{phone}</div>
            {email !== "-" && (
              <div className="truncate text-gray-600">{email}</div>
            )}
          </div>

          <div className="text-[10px] text-gray-500">
            {visitCount != null ? (
              <span>{visitCount} {t("visits")}</span>
            ) : days != null ? (
              <span>{days} {t("days_ago")}</span>
            ) : (
              <span>-</span>
            )}
            {firstVisit && lastVisit && (
              <>
                <span> • </span>
                <span>{t("last")}: {new Date(lastVisit).toLocaleDateString()}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientCard;