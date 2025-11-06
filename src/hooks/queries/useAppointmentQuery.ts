import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../api/config/apiClient";
import { updateAppointment } from "../../api/agenda/agenda";
import { AppointmentData } from "../../types/agenda";


export interface AppointmentCreateRequest {
  salonId: string;
  treatmentId: string;
  staffId: string;
  phoneNumber: string;
  startDate: string; // format: "15/01/2024, 11:30"
  duration: number;
  price: number;
  userComment: string;
  paid: boolean;
  giftCard: boolean;
  wasDeal: boolean;
}

export interface CreateAppointmentArgs {
  data: AppointmentCreateRequest;
  outsideHours: boolean;
}

export function useCreateAppointmentMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, CreateAppointmentArgs>({
    mutationFn: async ({ data, outsideHours }) => {
      const endpoint = outsideHours
        ? "/agendas/appointment-outside-hours"
        : "/agendas/appointment";

      console.log("Creating appointment with data:", data);
      console.log("Using endpoint:", endpoint);

      const response = await apiClient.post(endpoint, data);
      console.log("Appointment creation response:", response);
      return response.data;
    },
    onSuccess: () => {
      console.log(
        "Appointment created successfully! Client now associated with salon."
      );

      queryClient.invalidateQueries({ queryKey: ["clients"] });
      queryClient.invalidateQueries({ queryKey: ["client"] });

      queryClient.invalidateQueries({ queryKey: ["appointments"] });

      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === "agenda" || query.queryKey[0] === "agendas",
      });

      queryClient.refetchQueries({
        predicate: (query) =>
          query.queryKey[0] === "agenda" || query.queryKey[0] === "agendas",
      });

      queryClient.refetchQueries({ queryKey: ["clients"] });

      console.log(
        "All queries invalidated - client now appears in salon's client list"
      );
    },
    onError: (error) => {
      console.error("Failed to create appointment:", error);
    },
  });
}

export function useCancelAppointmentMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (appointmentId: string) => {
      console.log("Cancelling appointment with ID:", appointmentId);

      const response = await apiClient.patch(
        `/agendas/cancel-appointment/${appointmentId}`
      );
      console.log("Appointment cancellation response:", response);
      return response.data;
    },
    onSuccess: (_, appointmentId) => {
      console.log("Appointment cancelled successfully:", appointmentId);

      queryClient.invalidateQueries({ queryKey: ["appointments"] });

      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === "agenda" || query.queryKey[0] === "agendas",
      });

      queryClient.refetchQueries({
        predicate: (query) =>
          query.queryKey[0] === "agenda" || query.queryKey[0] === "agendas",
      });

      console.log("All queries invalidated after appointment cancellation");
    },
    onError: (error) => {
      console.error("Failed to cancel appointment:", error);
    },
  });
}

export function useDeleteAppointmentMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (appointmentId: string) => {
      console.log("Deleting appointment with ID:", appointmentId);

      const response = await apiClient.delete(
        `/agendas/appointment/${appointmentId}`
      );
      console.log("Appointment deletion response:", response);
      return response.data;
    },
    onSuccess: (_, appointmentId) => {
      console.log("Appointment deleted successfully:", appointmentId);

      queryClient.invalidateQueries({ queryKey: ["appointments"] });

      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === "agenda" || query.queryKey[0] === "agendas",
      });

      queryClient.refetchQueries({
        predicate: (query) =>
          query.queryKey[0] === "agenda" || query.queryKey[0] === "agendas",
      });

      console.log("All queries invalidated after appointment deletion");
    },
    onError: (error) => {
      console.error("Failed to delete appointment:", error);
    },
  });
}

export function useUpdateAppointmentMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    AppointmentData,
    Error,
    { 
      id: string; 
      staffId: string;
      updates: { 
        startDate?: string; 
        duration?: number; 
        treatmentId?: string; 
        staffId?: string; 
        clientId?: string;
        price?: number;
        paid?: boolean;
        giftCard?: boolean;
        clientNoShow?: boolean;
      } 
    }
  >({
    mutationFn: async ({ id, updates }) => {
      console.log("Updating appointment:", id, updates);
      return await updateAppointment(id, updates);
    },
    onSuccess: (_, variables) => {
      console.log("Appointment updated successfully:", variables.id);

      // Use the staffId from the variables (passed from the component)
      const staffId = variables.staffId;

      // Invalidate the specific staff member's agenda
      queryClient.invalidateQueries({ queryKey: ["agenda", staffId] });
      
      // Also invalidate any "agendas" queries that include this staff member
      queryClient.invalidateQueries({
        predicate: (query) => {
          // Check if it's an "agendas" query
          if (query.queryKey[0] === "agendas") {
            const staffIds = query.queryKey[1] as string[];
            // Invalidate if this staff member is in the list
            return Array.isArray(staffIds) && staffIds.includes(staffId);
          }
          return false;
        },
      });

      console.log(`Agenda refreshed for staff member: ${staffId}`);
    },
    onError: (error) => {
      console.error("Failed to update appointment:", error);
    },
  });
}

