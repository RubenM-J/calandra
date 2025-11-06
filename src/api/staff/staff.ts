import apiClient from "../config/apiClient";
import { ApiError } from "../config/apiError";
import { StaffData, StaffRequest } from "../../types/staff";

export async function fetchAllStaffBySalonId(
  salonId: string,
  signal?: AbortSignal
): Promise<StaffData[]> {
  try {
    const { data } = await apiClient.get<StaffData[]>(`/salons/${salonId}/staff`, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function updateStaffByStaffId(
  staffId: string,
  body: StaffRequest,
  signal?: AbortSignal
): Promise<boolean> {
  try {
    const { data } = await apiClient.put<boolean>(`/salons/update-staff/${staffId}`, body, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}
