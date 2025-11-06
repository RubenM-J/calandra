import { createFileRoute } from "@tanstack/react-router";
import { useProfile } from "../../hooks/queries/useProfileQuery";
import { Clients } from "../../components/Clients/Export";
import { useToast } from "../../contexts/ToastContext";

export const Route = createFileRoute("/_authenticated/client")({
  component: RouteComponent,
});

function RouteComponent() {
  const { showToast } = useToast();
  const { data: profile } = useProfile();
  const salon = profile?.ownedSalon;
  if (!salon) {
    return <div>No salon found</div>;
  }

  return <Clients salonId={salon.id} showToast={showToast}></Clients>;
}
