import { SetStateAction, useState } from "react";
import { DetailedSalonData, GeneralSalonData, SalonContactData } from "../../types/salon";
import { OpeningHoursData } from "../../types/openingHours";
import GeneralSalonEdits from "../SalonEdit/GeneralSalonEdits";
import ContactEdits from "../SalonEdit/ContactEdits";
import OpeningHoursEdits from "../SalonEdit/OpeningHoursEdits";
import StaffEdits from "../SalonEdit/StaffEdits";
import { useProfile } from "../../hooks/queries/useProfileQuery";
import TreatmentEdits from "../SalonEdit/TreatmentEdits";
import AddTreatmentModal from "../SalonEdit/AddTreatmentModal";
import { useCreateTreatmentMutation } from "../../hooks/queries/useTreatmentQuery";
import { CreateTreatmentRequest } from "../../hooks/queries/useTreatmentQuery";

interface ParentProps {
  activeTab: string;
  tempSalon: GeneralSalonData;
  setTempSalon: React.Dispatch<SetStateAction<GeneralSalonData>>;
  originalSalon: DetailedSalonData;
}

const Parent = ({ activeTab, tempSalon, setTempSalon, originalSalon }: ParentProps) => {
  const { data: profile } = useProfile();
  const { mutateAsync: createTreatment, status: createStatus } = useCreateTreatmentMutation();
  const [showAddTreatmentModal, setShowAddTreatmentModal] = useState(false);
  const [contactOriginalSalon, setContactOriginalSalon] = useState<SalonContactData>({
    email: originalSalon.email,
    phoneNumber: originalSalon.phoneNumber,
    socials: originalSalon.socials
  });
  const [openingHoursOriginalSalon, setOpeningHoursOriginalSalon] = useState<OpeningHoursData[]>(
    originalSalon.openingHours
  );

  const handleAddTreatment = () => {
    setShowAddTreatmentModal(true);
  };

  const handleSaveTreatment = async (treatment: CreateTreatmentRequest) => {
    try {
      await createTreatment({ salonId: originalSalon.id, data: treatment });
      setShowAddTreatmentModal(false);
    } catch (error) {
      console.error("Error creating treatment:", error);
    }
  };

  const handleCancelAddTreatment = () => {
    setShowAddTreatmentModal(false);
  };

  return (
    <>
      {activeTab === "salon" && (
        <GeneralSalonEdits
          tempSalon={tempSalon}
          setTempSalon={setTempSalon}
          originalSalon={originalSalon}
        />
      )}
      {activeTab === "staff" && (
        <StaffEdits
          originalSalon={originalSalon}
        />
      )}
      {activeTab === "treatment"  && (
        <>
          <TreatmentEdits
            originalSalon={originalSalon}
            onAddTreatment={handleAddTreatment}
          />
          <AddTreatmentModal
            isOpen={showAddTreatmentModal}
            onClose={handleCancelAddTreatment}
            onSave={handleSaveTreatment}
            isSaving={createStatus === "pending"}
          />
        </>
      )}
      {activeTab === "contact" && (
        <ContactEdits
          tempSalon={contactOriginalSalon}
          setTempSalon={setContactOriginalSalon}
          originalSalon={originalSalon} />
      )}
      {activeTab === "opening-hours" && (
        <OpeningHoursEdits
          openingHours={openingHoursOriginalSalon}
          setOpeningHours={setOpeningHoursOriginalSalon}
          originalSalon={originalSalon}
        />
      )}
    </>
  );
};

export default Parent;