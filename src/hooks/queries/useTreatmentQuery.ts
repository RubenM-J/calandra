import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../api/config/apiClient";
import { TreatmentData } from "../../types/treatment";

export interface CreateTreatmentRequest {
  categoryKey: string;
  name: string;
  price: number;
  duration: number;
  advancePayment: number;
  description: string;
  subcategory: string;
  defaultContractLocale: string;
  metadataJson: string;
}

export interface UpdateTreatmentRequest extends CreateTreatmentRequest {
  isActive: boolean;
}

export function useTreatments(salonId?: string) {
  return useQuery<TreatmentData[], Error>({
    queryKey: ["treatments", salonId],
    queryFn: async () => {
      if (!salonId) {
        throw new Error("Salon ID is required");
      }
      const response = await apiClient.get<TreatmentData[]>(
        `/treatments/by-salon/${salonId}`
      );
      return response.data;
    },
    enabled: !!salonId,
  });
}

export function useCreateTreatmentMutation() {
  const queryClient = useQueryClient();

  return useMutation<TreatmentData, Error, { salonId: string, data: CreateTreatmentRequest }>({
    mutationFn: async ({ salonId, data }) => {
      const response = await apiClient.post<TreatmentData>(`/treatment/${salonId}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["treatments"] });
      queryClient.invalidateQueries({queryKey: ["profile"]});
    },
  });
}

export function useUpdateTreatmentMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    TreatmentData,
    Error,
    { treatmentId: string; data: UpdateTreatmentRequest }
  >({
    mutationFn: async ({ treatmentId, data }) => {
      const response = await apiClient.put<TreatmentData>(
        `/treatment/${treatmentId}`,
        data
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["treatments"] });
      queryClient.invalidateQueries({queryKey: ["profile"]});
    },
  });
}

export function useDeleteTreatmentMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { treatmentId: string }>({
    mutationFn: async ({ treatmentId }) => {
      await apiClient.delete(`/treatment/${treatmentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["treatments"] });
      queryClient.invalidateQueries({queryKey: ["profile"]});
    },
  });
}
