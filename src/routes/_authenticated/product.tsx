import { createFileRoute } from "@tanstack/react-router";
import { useProfile } from "../../hooks/queries/useProfileQuery";
import { Products } from "../../components/Products/Export";
import { useToast } from "../../contexts/ToastContext";

export const Route = createFileRoute("/_authenticated/product")({
    component: RouteComponent,
});

function RouteComponent() {
    const { showToast } = useToast();
    const {
        data: profile
    } = useProfile();
    const salon = profile?.ownedSalon;
    if(!salon){
        return <div>No salon found</div>;
    }

    return <Products salon={salon} showToast={showToast}></Products>
}
