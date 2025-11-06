import { ReportRequest, Report } from "../../types/report";
import apiClient from "../config/apiClient";
import { ApiError } from "../config/apiError";

export async function fetchAllReportsBySalonId(
  salonId: string,
  params?: {
    startDate?: string;
    endDate?: string;
    pageSize?: number;
    pageNumber?: number;
  },
  signal?: AbortSignal
): Promise<{ items: Report[]; totalCount: number }> {
  try {
    const queryParams = new URLSearchParams();
    
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.pageSize) queryParams.append('pageSize', params.pageSize.toString());
    if (params?.pageNumber) queryParams.append('pageNumber', params.pageNumber.toString());
    
    const url = `/reports/by-salon-paged/${salonId}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    
    const { data } = await apiClient.get<{ items: Report[]; totalCount: number }>(url, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function createReportByAppointmentId(
  appointmentId: string,
  body: ReportRequest,
  signal?: AbortSignal
): Promise<Report> {
  try {
    const { data } = await apiClient.post<Report>(`/reports/${appointmentId}`, body, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function updateReport(
  reportId: string,
  body: ReportRequest,
  signal?: AbortSignal
): Promise<Report> {
  try {
    const { data } = await apiClient.put<Report>(`/reports/${reportId}`, body, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}