import React, { useMemo, useState } from "react";
import { PagedResult } from "../../types/generic";
import { useLanguage } from "../../hooks/useTranslation";
import ClientCard from "./ClientCard";
import Searchbar from "../ui/elements/Searchbar";
import Loading from "../ui/elements/Loading";
import Error from "../ui/elements/Error";
import Info from "../ui/elements/Info";
import { Client } from "../../types/client";

interface ClientsViewProps {
  clients?: Client[] | PagedResult<Client> | null;
  isLoading?: boolean;
  error?: Error | null;
  onSelect?: (client: Client) => void;
}

const isPaged = (v: any): v is PagedResult<Client> =>
  v && Array.isArray(v.items);

const ClientsView: React.FC<ClientsViewProps> = ({
  clients,
  isLoading,
  error,
  onSelect,
}) => {
  const { t } = useLanguage();
  const [search, setSearch] = useState("");

  const list = useMemo(() => {
    if (!clients) return [];
    if (Array.isArray(clients)) return clients;
    if (isPaged(clients)) return clients.items;
    return [];
  }, [clients]);

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return list;
    return list.filter((item: any) => {
      const name =
        (item.name as string) ||
        `${item.firstName || ""} ${item.lastName || ""}`.trim();
      const phone = item.phoneNumber || "";
      const email = (item.email || "").toLowerCase();
      return (
        name.toLowerCase().includes(s) || phone.includes(s) || email.includes(s)
      );
    });
  }, [list, search]);

  const getClientKey = (c: any) => {
    return c.clientId ?? c.id ?? c.name ?? `${c.firstName || ""} ${c.lastName || ""}`.trim();
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow p-6 mb-3 flex gap-4">
        <Searchbar
          value={search}
          onChange={setSearch}
          placeholder={t("search_clients_placeholder")}
        />
      </div>
      <div className="h-[calc(100vh-260px)] overflow-y-auto pr-2">
        {isLoading ? (
          <Loading />
        ) : error ? (
          <Error message={error.message} />
        ) : filtered.length === 0 ? (
          <Info message={t("no_clients_found")} />
        ) : (
          <div className="bg-white rounded-xl shadow p-6">
            <div className="space-y-3">
              {filtered.map((c: any) => {
                const key = getClientKey(c);
                return (
                  <ClientCard
                    key={key}
                    client={c}
                    onSelect={onSelect}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientsView;
