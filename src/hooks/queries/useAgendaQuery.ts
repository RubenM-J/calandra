import { useQuery } from "@tanstack/react-query";
import { AgendaData } from "../../types/agenda";
import { fetchAgendaByStaffId } from "../../api/agenda/agenda";

export const useStaffAgenda = (staffId: string | undefined) => {
  return useQuery({
    queryKey: ["agenda", staffId],
    queryFn: () =>
      staffId ? fetchAgendaByStaffId(staffId) : Promise.resolve(null),
    enabled: !!staffId,
  });
};

export const useAllStaffAgendas = (staffIds: string[]) => {
  return useQuery({
    queryKey: ["agendas", staffIds],
    queryFn: async () => {
      if (!staffIds.length) return [];

      const results = await Promise.all(
        staffIds.map((id) =>
          fetchAgendaByStaffId(id).catch((error) => {
            console.error(`Failed to fetch agenda for staff ${id}:`, error);
            return null;
          })
        )
      );

      return results.filter(Boolean) as AgendaData[];
    },
    enabled: staffIds.length > 0,
  });
};

export const useAllAppointments = (staffIds: string[]) => {
  const { data: agendas, ...rest } = useAllStaffAgendas(staffIds);

  const appointments =
    agendas?.flatMap((agenda) => agenda?.appointments || []) || [];

  return {
    appointments,
    ...rest,
  };
};
