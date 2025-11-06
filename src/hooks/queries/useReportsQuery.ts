import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  fetchAllReportsBySalonId,
  createReportByAppointmentId,
  updateReport
} from "../../api/reports/reports";
import { ReportRequest } from "../../types/report";

interface UseReportsQueryParams {
  salonId: string | undefined;
  startDate?: string;
  endDate?: string;
  pageSize?: number;
  pageNumber?: number;
}

export const useReportsQuery = ({
  salonId,
  startDate,
  endDate,
  pageSize = 10,
  pageNumber = 1
}: UseReportsQueryParams) => {
  return useQuery({
    queryKey: ["reports", salonId, startDate, endDate, pageSize, pageNumber],
    queryFn: () => {
      if (!salonId) return Promise.resolve({ items: [], totalCount: 0 });
      
      return fetchAllReportsBySalonId(salonId, {
        startDate,
        endDate,
        pageSize,
        pageNumber
      });
    },
    enabled: !!salonId,
  });
};

export function useCreateReportMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ appointmentId, reportData }: { appointmentId: string; reportData: ReportRequest }) => {
      return await createReportByAppointmentId(appointmentId, reportData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });
}

export function useUpdateReportMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ reportId, reportData }: { reportId: string; reportData: ReportRequest }) => {
      return await updateReport(reportId, reportData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });
}
