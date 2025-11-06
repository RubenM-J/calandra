import { createFileRoute } from "@tanstack/react-router";
import { useProfile } from "../../hooks/queries/useProfileQuery";
import React, { useEffect, useMemo, useState } from "react";
import { SalonEditNavBar } from "../../components/SalonEdit/SalonEditNavBar/Export";
import { SalonEditView } from "../../components/SalonEdit/Export";
import { DetailedSalonData, GeneralSalonData } from "../../types/salon";
import { useSalonDetailsQuery } from "../../hooks/queries/useSalonQuery";
import Loading from "../../components/ui/elements/Loading";
import Error from "../../components/ui/elements/Error";

export const Route = createFileRoute("/_authenticated/salon")({
  component: RouteComponent,
});

const TABS: { id: string; label: string; icon: string }[] = [
  { id: "salon", label: "Salon", icon: "BuildingStorefrontIcon" },
  { id: "contact", label: "Contact", icon: "EnvelopeIcon" },
  { id: "opening-hours", label: "Opening Hours", icon: "ClockIcon" },
  { id: "policies", label: "Policies", icon: "DocumentTextIcon" },
];

const PREM_TABS: { id: string; label: string; icon: string }[] = [
  { id: "staff", label: "Staff", icon: "BuildingStorefrontIcon" },
  { id: "treatment", label: "Treatments", icon: "ScissorsIcon" },
];

function RouteComponent() {
  const {
    data: profile,
    isLoading: isProfileLoading,
    error: profileError,
  } = useProfile();

  const {
    data: detailedSalon,
    isLoading: isDetailedSalonLoading,
    error: detailedSalonError,
  } = useSalonDetailsQuery(profile?.ownedSalon?.id || "");

  const [activeTab, setActiveTab] = useState<string>("salon");

  const tempSalonData = useMemo(() => {
    if (!profile?.ownedSalon || !detailedSalon) return null;

    return {
      name: profile.ownedSalon.name,
      description: detailedSalon.description,
      address: detailedSalon.location.address,
      city: detailedSalon.location.city,
      country: detailedSalon.location.country,
      latitude: detailedSalon.location.latitude.toString(),
      longitude: detailedSalon.location.longitude.toString(),
      postalCode: detailedSalon.location.postalCode,
      stateOrProvince: detailedSalon.location.stateOrProvince,
    };
  }, [profile?.ownedSalon, detailedSalon]);

  const [tempSalon, setTempSalon] = useState<GeneralSalonData | null>(
    null
  );
  const [originalSalon, setOriginalSalon] = useState<DetailedSalonData | null>(null);

  useEffect(() => {
    if (tempSalonData) {
      setTempSalon(tempSalonData);
    }
  }, [tempSalonData]);

  useEffect(() => {
    if (detailedSalon) {
      setOriginalSalon((prev) => prev || detailedSalon);
    }
  }, [detailedSalon, tempSalonData]);

  if (isProfileLoading || isDetailedSalonLoading) return <Loading />;
  if (profileError) return <Error message="Error loading profile" />;
  if (detailedSalonError) return <Error message="Error loading salon details" />;
  if (!profile) return <Error message="No profile found" />;
  if (!detailedSalon) return <Error message="No salon details found" />;
  if (!tempSalon) return <Loading />;

  return (
    <div className="h-full w-full flex flex-col">
      <div className="sm:hidden flex flex-col h-full">
        <div className="sticky top-0 z-10">
          <SalonEditNavBar
            tabs={TABS}
            premTabs={PREM_TABS}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
        </div>
        <div className="bg-white shadow-sm p-6 flex-1 overflow-auto">
          <SalonEditView
            activeTab={activeTab}
            tempSalon={tempSalon}
            originalSalon={originalSalon!}
            setTempSalon={setTempSalon as React.Dispatch<React.SetStateAction<GeneralSalonData>>}
          />
        </div>
      </div>

      <div className="hidden sm:flex flex-1 overflow-hidden">
        <div className="flex-shrink-0">
          <SalonEditNavBar
            tabs={TABS}
            premTabs={PREM_TABS}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
        </div>
        <div className="bg-white shadow-sm p-6 flex-1 overflow-auto rounded-br-2xl rounded-tr-2xl">
          <SalonEditView
            activeTab={activeTab}
            tempSalon={tempSalon}
            originalSalon={originalSalon!}
            setTempSalon={setTempSalon as React.Dispatch<React.SetStateAction<GeneralSalonData>>}
          />
        </div>
      </div>
    </div>
  );
}