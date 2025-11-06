import React from "react";
import { useClientsQuery } from "../../../hooks/queries/useClientQuery";
import ClientsView from "../ClientsView";
import { Client } from "../../../types/client";

interface AllClientsTabProps {
  salonId: string;
  onSelect?: (client: Client) => void;
}

const AllClientsTab: React.FC<AllClientsTabProps> = ({ salonId, onSelect }) => {
  const {
    data: clients = [],
    isLoading,
    error,
  } = useClientsQuery(salonId);

  return (
    <ClientsView
      clients={clients}
      isLoading={isLoading}
      error={error ?? null}
      onSelect={onSelect}
    />
  );
};

export default AllClientsTab;
