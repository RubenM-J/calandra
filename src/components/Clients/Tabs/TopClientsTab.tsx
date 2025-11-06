import React, { useMemo, useState } from "react";
import {
  SalonClientsTopEarnerData,
  useTopClientsQuery,
} from "../../../hooks/queries/useClientQuery";
import ClientsView from "../ClientsView";
import { useLanguage } from "../../../hooks/useTranslation";
import { Client } from "../../../types/client";

interface TopClientsTabProps {
  salonId: string;
  onSelect?: (client: Client) => void;
}

const TopClientsTab: React.FC<TopClientsTabProps> = ({ salonId, onSelect }) => {
  const [topCount, setTopCount] = useState<number>(10);
  const [byRevenue, setByRevenue] = useState<boolean>(false);
  const { t } = useLanguage();

  const {
    data: topClients = [],
    isLoading,
    error,
  } = useTopClientsQuery(salonId, topCount, byRevenue);

  const normalizedClients = useMemo(() => {
    return topClients.map((client): Client & Partial<SalonClientsTopEarnerData> => {
      const rawName = client.name?.trim() ?? "";
      const [firstName, ...rest] = rawName.split(" ").filter(Boolean);

      const lastVisit =
        client.lastVisit != null ? new Date(client.lastVisit) : null;

      return {
        id: client.id,
        clientId: client.clientId,
        firstName: firstName || rawName || "-",
        lastName: rest.join(" "),
        phoneNumber: client.phoneNumber ?? "",
        email: client.email ?? "",
        firstVisit: null,
        lastVisit,
        isBanned: false,
        notes: null,
        daysSinceLastVisit: null,
        visitCount: client.visitCount,
        totalSpent: client.totalSpent,
      };
    });
  }, [topClients]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-3">
        <label className="text-sm text-gray-700">{t("top_count")}</label>
        <input
          type="number"
          min={1}
          className="w-24 px-2 py-1 border rounded"
          value={topCount}
          onChange={(e) => setTopCount(Number(e.target.value || 0))}
        />
        <label className="flex items-center gap-2 ml-4 text-sm">
          <input
            type="checkbox"
            checked={byRevenue}
            onChange={(e) => setByRevenue(e.target.checked)}
          />
          {t("by_revenue")}
        </label>
      </div>

      <ClientsView
        clients={normalizedClients}
        isLoading={isLoading}
        error={error ?? null}
        onSelect={onSelect}
      />
    </div>
  );
};

export default TopClientsTab;
