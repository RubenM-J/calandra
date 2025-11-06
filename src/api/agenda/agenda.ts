import apiClient from "../config/apiClient";
import { ApiError } from "../config/apiError";
import { AgendaData, AppointmentData } from "../../types/agenda";

/**
 * GET /salons/agenda/{staffId}
 */
export async function fetchAgendaByStaffId(
  staffId: string,
  signal?: AbortSignal
): Promise<AgendaData> {
  try {
    const { data } = await apiClient.get<AgendaData>(`/agendas/${staffId}`, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function updateAppointment(
  appointmentId: string,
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
): Promise<AppointmentData> {
  try {
    // Convert startDate from "dd/MM/yyyy, HH:mm" to ISO 8601 DateTimeOffset format
    let formattedUpdates = { ...updates };
    
    if (updates.startDate) {
      // Parse the date string format: "dd/MM/yyyy, HH:mm"
      const [datePart, timePart] = updates.startDate.split(', ');
      const [day, month, year] = datePart.split('/');
      const [hours, minutes] = timePart.split(':');
      
      // Create a Date object and convert to ISO string
      const date = new Date(
        parseInt(year),
        parseInt(month) - 1, // Month is 0-indexed
        parseInt(day),
        parseInt(hours),
        parseInt(minutes)
      );
      
      // Convert to ISO 8601 format (DateTimeOffset)
      formattedUpdates.startDate = date.toISOString();
    }
    
    const { data } = await apiClient.patch<AppointmentData>(
      `/agendas/update-appointment/${appointmentId}`,
      formattedUpdates
    );
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}
