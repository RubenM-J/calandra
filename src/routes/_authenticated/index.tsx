import { createFileRoute } from "@tanstack/react-router";
import { AgendaToday } from "../../components/AgendaToday/Export";
import { useProfile } from "../../hooks/queries/useProfileQuery";
import { useAllAppointments } from "../../hooks/queries/useAgendaQuery";
import { useState } from "react";
import CreateAppointmentForm from "../../components/AgendaToday/CreateAppointmentForm";
import { useTreatments } from "../../hooks/queries/useTreatmentQuery";
import { ToDo } from "../../components/Todo/Export";
import Loading from "../../components/ui/elements/Loading";
import { useToast } from "../../contexts/ToastContext";

export const Route = createFileRoute("/_authenticated/")({
  component: HomePage,
});

function HomePage() {
  const { showToast } = useToast();
  const [isMerged, setIsMerged] = useState(false);
  const {
    data: profile,
    isLoading: isProfileLoading,
    error: profileError,
  } = useProfile();
  const staffIds = profile?.ownedSalon?.staff?.map((staff) => staff.id) ?? [];
  const { data: treatments } = useTreatments(profile?.ownedSalon?.id);
  const {
    appointments,
    isLoading: isAgendasLoading,
    error: agendasError,
  } = useAllAppointments(staffIds);

  if (isProfileLoading || isAgendasLoading) {
    return <Loading />;
  }

  if (!profile) {
    return <div>No profile found</div>;
  }

  if (agendasError || profileError) {
    return <div>Error: {agendasError?.message || profileError?.message}</div>;
  }

  const salon = profile.ownedSalon;

  return (
    <div className="md:h-full relative">
      <div className="grid gap-6 grid-cols-1 md:grid-cols-3 md:grid-rows-1 md:h-full">
        <div className="flex min-h-screen md:min-h-0 md:h-full">
          <AgendaToday
            salon={salon}
            appointments={appointments}
            onAdd={() => setIsMerged(true)}
            treatments={treatments ?? []}
          />
        </div>
        {isMerged ? (
          <div className="flex min-h-screen md:min-h-0 md:h-full">
            <CreateAppointmentForm onClose={() => setIsMerged(false)}/>
          </div>
        ) : (
          <>
            <div className="flex min-h-screen md:min-h-0 md:h-full">
              <ToDo salonId={salon.id} showToast={showToast} />
            </div>
            <div className="hidden sm:flex min-h-screen md:min-h-0 md:h-full">
            </div>
          </>
        )}
      </div>
    </div>
  );
}
