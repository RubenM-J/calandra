import React from "react";
import { CalendarIcon } from "@heroicons/react/24/outline";

interface FabAction {
  id: string;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  color?: string;
}

interface UseFabActionsProps {
  onCreateAppointment?: () => void;
}

export const useFabActions = ({
  onCreateAppointment,
}: UseFabActionsProps): FabAction[] => {
  const actions: FabAction[] = [
    // Only appointment creation for now
    {
      id: "create-appointment",
      icon: <CalendarIcon className="h-6 w-6" />,
      label: "Nieuwe Afspraak",
      onClick: onCreateAppointment || (() => {}),
      color: "bg-blue-500 hover:bg-blue-600 text-white",
    },
  ];

  return actions;
};
