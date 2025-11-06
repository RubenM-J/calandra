import { useState, useEffect } from "react";
import { useClientQuery, ClientLookupRequest } from "./queries/useClientQuery";
import { Client } from "../types/conversation";
import type { Client as RawClient } from "../types/client";

export interface UseClientDatabaseSearchReturn {
  databaseClient: Client | null;
  isDatabaseSearching: boolean;
  noDatabaseResult: boolean;
  searchDatabaseClient: (phoneNumber: string) => void;
  resetSearch: () => void;
}

export const useClientDatabaseSearch = (): UseClientDatabaseSearchReturn => {
  const [searchParams, setSearchParams] = useState<ClientLookupRequest | null>(
    null
  );
  const [noDatabaseResult, setNoDatabaseResult] = useState(false);

  const {
    data: databaseClient,
    isLoading,
    error,
  } = useClientQuery(searchParams || { phoneNumber: "", email: "" }, {
    enabled: !!searchParams?.phoneNumber,
  });

  useEffect(() => {
    if (error) {
      setNoDatabaseResult(true);
    } else if (databaseClient) {
      setNoDatabaseResult(false);
    }
  }, [error, databaseClient]);

  const searchDatabaseClient = (phoneNumber: string) => {
    setNoDatabaseResult(false);
    setSearchParams({ phoneNumber, email: "" });
  };

  const resetSearch = () => {
    setSearchParams(null);
    setNoDatabaseResult(false);
  };

  // Map the raw client from the API (RawClient) to the conversation.Client shape by ensuring fullName exists.
  const mappedDatabaseClient: Client | null = databaseClient
    ? {
        id: databaseClient.id,
        firstName: databaseClient.firstName,
        lastName: databaseClient.lastName,
        email: databaseClient.email,
        phoneNumber: databaseClient.phoneNumber,
        fullName:
          // prefer an existing fullName if present on the raw object, otherwise build it
          (databaseClient as Partial<RawClient & { fullName?: string }>)
            .fullName ??
          `${databaseClient.firstName} ${databaseClient.lastName}`,
      }
    : null;

  return {
    databaseClient: mappedDatabaseClient,
    isDatabaseSearching: isLoading,
    noDatabaseResult,
    searchDatabaseClient,
    resetSearch,
  };
};
