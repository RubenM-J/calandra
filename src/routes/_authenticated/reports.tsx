import { createFileRoute } from '@tanstack/react-router'
import { Reports } from '../../components/Reports/Export';
import { useProfile } from '../../hooks/queries/useProfileQuery';
import { useToast } from "../../contexts/ToastContext";

export const Route = createFileRoute("/_authenticated/reports")({
  component: RouteComponent,
});

function RouteComponent() {
  const { showToast } = useToast();
  const { data: profile } = useProfile();
  const salon = profile?.ownedSalon;
  if (!salon) {
    return <div>No salon found</div>;
  }

  return <Reports salon={salon} showToast={showToast}></Reports>;
}
