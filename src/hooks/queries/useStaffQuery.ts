import { useQueryClient, useMutation } from "@tanstack/react-query";
import { StaffRequest } from "../../types/staff";
import apiClient from "../../api/config/apiClient";

export function useUpdateStaffMutation() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, {staffId: string; data: StaffRequest}>({
    mutationFn: async ({staffId, data}) => {
      const response = await apiClient.put<void>(`/salons/update-staff/${staffId}`, data);
      return response.data;
    },
    onSuccess: (_) => {
      queryClient.invalidateQueries({queryKey: ["profile"]})
    }}
  )}

export function useCreateStaffMutation() {
  const queryClient = useQueryClient();
  return useMutation<boolean, Error, { salonId: string; data: StaffRequest }>({
    mutationFn: async ({ salonId, data }) => {
      const response = await apiClient.post<boolean>(`/salons/create-staff/${salonId}`, data);
      return response.data;
    },
    onSuccess: (_) => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

export function useDeleteStaffMutation() {
  const queryClient = useQueryClient();
  return useMutation<boolean, Error, { staffId: string }>({
    mutationFn: async ({ staffId }) => {
      const response = await apiClient.delete<boolean>(`/salons/delete-staff/${staffId}`);
      return response.data;
    },
    onSuccess: (_) => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

export function useUpdateStaffHoursMutation() {
  const queryClient = useQueryClient();
  return useMutation<boolean, Error, { staffId: string; workingHours: { day: string; openTime: string; closeTime: string }[] }>({
    mutationFn: async ({ staffId, workingHours }) => {
      try {
        const putResponse = await apiClient.put<boolean>(`/agendas/${staffId}`, { workingHours });
          return putResponse.data;
      } catch (err: any) {
        throw err;
      }
    },
    onSuccess: (_) => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

export function useStaffAgendaQuery(staffId: string | undefined) {
  return useMutation<{ workingHours: { day: string; openTime: string; closeTime: string }[] }, Error, void>({
    mutationFn: async () => {
      if (!staffId) throw new Error("No staffId provided");
      const response = await apiClient.get<{ workingHours: { day: string; openTime: string; closeTime: string }[] }>(`/agendas/${staffId}`);
      return response.data;
    },
  });
}