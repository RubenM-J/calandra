import { createFileRoute } from "@tanstack/react-router";
import { useProfile } from "../../hooks/queries/useProfileQuery";
import { Treatments } from "../../components/Treatments/Export";

export const Route = createFileRoute("/_authenticated/treatment")({
    component: RouteComponent,
});

function RouteComponent() {
    const { data: profile } = useProfile();
    const salon = profile?.ownedSalon;
    if(!salon){ 
        return <p>No salon found</p> 
    }
    return <Treatments salon={salon}></Treatments>
}