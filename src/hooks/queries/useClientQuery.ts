import { useQuery, useMutation } from "@tanstack/react-query";
import apiClient from "../../api/config/apiClient";
import { PagedResult } from "../../types/generic";
import {
  AttentionItem,
  AttentionItemRequest,
  Client,
  ExtendedClient,
} from "../../types/client";
import { AppointmentData } from "../../types/agenda";

export type BanInfo = {
  reason: string;
  bannedUntilOffset: string | Date;
};

export type SalonClientDetailsData = Omit<
  ExtendedClient,
  "ban" | "appointments" | "loyaltyPoints"
> & {
  ban: BanInfo | null;
  appointments: AppointmentData[];
};

export interface SalonClientsTopEarnerData {
  id: string;
  clientId: string;
  name: string;
  phoneNumber: string;
  email: string;
  visitCount: number;
  totalSpent: number;
  lastVisit: string | Date | null;
}

export interface ClientCreateRequest {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email?: string;
}

export interface ClientLookupRequest {
  phoneNumber: string;
  email?: string;
}

export function useClientsQuery(salonId: string) {
  return useQuery<Client[], Error>({
    queryKey: ["clients", salonId],
    queryFn: async () => {
      const response = await apiClient.get<Client[]>(`/clients/${salonId}/all`);
      return response.data;
    },
    enabled: !!salonId,
  });
}

export function useSalonClientDetailsQuery(salonId: string, clientId: string) {
  return useQuery<SalonClientDetailsData | null, Error>({
    queryKey: ["clients", salonId, clientId],
    queryFn: async () => {
      const response = await apiClient.get<SalonClientDetailsData | null>(
        `/clients/${salonId}/client/${clientId}`
      );
      return response.data;
    },
    enabled: !!salonId && !!clientId,
  });
}

export function useCreateClientMutation() {
  return useMutation<void, Error, { data: ClientCreateRequest }>({
    mutationFn: async ({ data }) => {
      const response = await apiClient.post("/clients/new", data);
      return response.data;
    },
    onSuccess: () => {},
  });
}

export function useBanClientMutation() {
  return useMutation<
    void,
    Error,
    { salonId: string; clientId: string; data: BanInfo }
  >({
    mutationFn: async ({ salonId, clientId, data }) => {
      const response = await apiClient.patch(
        `/clients/${salonId}/ban-client/${clientId}`,
        data
      );
      return response.data;
    },
    onSuccess: () => {},
  });
}

export function useUnbanClientMutation() {
  return useMutation<void, Error, { salonId: string; clientId: string }>({
    mutationFn: async ({ salonId, clientId }) => {
      const response = await apiClient.patch(
        `/clients/${salonId}/unban-client/${clientId}`
      );
      return response.data;
    },
    onSuccess: () => {},
  });
}

export function useClientQuery(
  clientLookup: ClientLookupRequest,
  options?: { enabled?: boolean }
) {
  return useQuery<Client, Error>({
    queryKey: ["client", clientLookup.phoneNumber],
    queryFn: async () => {
      const response = await apiClient.post<Client>(
        `/clients/find-client`,
        clientLookup
      );
      return response.data;
    },
    enabled: options?.enabled !== false && !!clientLookup.phoneNumber,
  });
}

export function useTopClientsQuery(
  salonId: string,
  topCount: number,
  byRevenue: boolean
) {
  return useQuery<SalonClientsTopEarnerData[], Error>({
    queryKey: ["clientTopEarners", salonId, topCount, byRevenue],
    queryFn: async () => {
      const response = await apiClient.get<SalonClientsTopEarnerData[]>(
        `/clients/${salonId}/top-clients`,
        {
          params: {
            topCount,
            byRevenue,
          },
        }
      );
      return response.data;
    },
    enabled: !!salonId,
  });
}

export function useInactiveClientsQuery(
  salonId: string,
  daysInactive: number,
  page: number,
  pageSize: number
) {
  return useQuery<PagedResult<Client>, Error>({
    queryKey: ["inactiveClients", salonId],
    queryFn: async () => {
      const response = await apiClient.get<PagedResult<Client>>(
        `/clients/${salonId}/inactive-clients`,
        {
          params: {
            daysInactive,
            page,
            pageSize,
          },
        }
      );
      return response.data;
    },
    enabled: !!salonId,
  });
}

export function useCreateAttentionItemMutation() {
  return useMutation<
    AttentionItem,
    Error,
    { salonClientId: string; data: AttentionItemRequest }
  >({
    mutationFn: async ({ salonClientId, data }) => {
      const response = await apiClient.post<AttentionItem>(
        `/clients/attention-item/${salonClientId}`,
        data
      );
      return response.data;
    },
  });
}

export function useAttentionItemsQuery(salonClientId: string) {
  return useQuery<AttentionItem[], Error>({
    queryKey: ["attentionItems", salonClientId],
    queryFn: async () => {
      const response = await apiClient.get<AttentionItem[]>(
        `/clients/attention-items-by-salon-client/${salonClientId}`
      );
      return response.data;
    },
    enabled: !!salonClientId,
  });
}

export function useDeleteAttentionItemMutation() {
  return useMutation<void, Error, { attentionItemId: string }>({
    mutationFn: async ({ attentionItemId }) => {
      const response = await apiClient.delete(
        `/clients/attention-item/${attentionItemId}`
      );
      return response.data;
    },
  });
}

export function useUpdateAttentionItemMutation() {
  return useMutation<
    AttentionItem,
    Error,
    { attentionItemId: string; data: AttentionItemRequest }
  >({
    mutationFn: async ({ attentionItemId, data }) => {
      const response = await apiClient.put<AttentionItem>(
        `/clients/attention-item/${attentionItemId}`,
        data
      );
      return response.data;
    },
  });
}
