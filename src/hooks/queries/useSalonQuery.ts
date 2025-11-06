import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DetailedSalonData, UpdateSalonRequest } from "../../types/salon";
import { OpeningHoursData } from "../../types/openingHours";
import apiClient from "../../api/config/apiClient";

export interface UpdateOpeningHoursRequest {
  openingHours: OpeningHoursData[];
}


export const useSalonDetailsQuery = (salonId: string) => {
  return useQuery<DetailedSalonData, Error>({
    queryKey: ["salon", salonId],
    queryFn: async () => {
      const response = await apiClient.get<DetailedSalonData>(`/salons/detailed/${salonId}`);
      return response.data;
    },
    enabled: !!salonId,
  });
}

export function useUpdateSalonMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    DetailedSalonData,
    Error,
    { salonId: string; data: UpdateSalonRequest }
  >({
    mutationFn: async ({ salonId, data }) => {
      const response = await apiClient.put<DetailedSalonData>(
        `/salons/${salonId}`,
        data
      );
      return response.data;
    },
    onSuccess: (_, { salonId }) => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["salon", salonId] });
    },
  });
}

export function useUpdateSalonOpeningHoursMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    Error,
    { salonId: string; data: UpdateOpeningHoursRequest }
  >({
    mutationFn: async ({ salonId, data }) => {
      const response = await apiClient.put(`/salons/oh/${salonId}`, data);
      return response.data;
    },
    onSuccess: (_, {salonId}) => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["salon", salonId] });
    },
  });
}

