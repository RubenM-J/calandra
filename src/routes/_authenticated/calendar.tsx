import { createFileRoute } from "@tanstack/react-router";
import Calendar from "../../components/Calendar/Parent";
import { useProfile } from "../../hooks/queries/useProfileQuery";

export const Route = createFileRoute("/_authenticated/calendar")({
  component: RouteComponent,
});

function RouteComponent() {
  const { data: profile } = useProfile();
  const salon = profile?.ownedSalon;

  if (!salon) {
    return <div>No salon found</div>;
  }

  return <Calendar salon={salon} />;
}
