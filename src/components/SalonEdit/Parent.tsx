import { SetStateAction, useState } from "react";
import { DetailedSalonData, GeneralSalonData, SalonContactData } from "../../types/salon";
import { OpeningHoursData } from "../../types/openingHours";
import GeneralSalonEdits from "../SalonEdit/GeneralSalonEdits";
import ContactEdits from "../SalonEdit/ContactEdits";
import OpeningHoursEdits from "../SalonEdit/OpeningHoursEdits";
import StaffEdits from "../SalonEdit/StaffEdits";
import TreatmentEdits from "../SalonEdit/TreatmentEdits";
import AddTreatmentModal from "./AddTreatmentModal";
import TreatmentDetailsModal from "./TreatmentDetailsModal";
import { CreateTreatmentRequest, useCreateTreatmentMutation, useDeleteTreatmentMutation, useUpdateTreatmentMutation, UpdateTreatmentRequest } from "../../hooks/queries/useTreatmentQuery";
import Toast from "../ui/toast/Toast";
import { TreatmentData } from "../../types/treatment";

interface ParentProps {
  activeTab: string;
  tempSalon: GeneralSalonData;
  setTempSalon: React.Dispatch<SetStateAction<GeneralSalonData>>;
  originalSalon: DetailedSalonData;
}

const Parent = ({ activeTab, tempSalon, setTempSalon, originalSalon }: ParentProps) => {
  const { mutateAsync: createTreatment, status: createStatus } = useCreateTreatmentMutation();
  const { mutateAsync: deleteTreatment } = useDeleteTreatmentMutation();
  const { mutateAsync: updateTreatment, status: updateStatus } = useUpdateTreatmentMutation();
  const [addTreatmentVisible, setAddTreatmentVisible] = useState<boolean>(false);
  const [selectedTreatment, setSelectedTreatment] = useState<TreatmentData | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [contactOriginalSalon, setContactOriginalSalon] = useState<SalonContactData>({
    email: originalSalon.email,
    phoneNumber: originalSalon.phoneNumber,
    socials: originalSalon.socials
  });
  const [openingHoursOriginalSalon, setOpeningHoursOriginalSalon] = useState<OpeningHoursData[]>(
    originalSalon.openingHours
  );

  function handleAddTreatment() {
    setAddTreatmentVisible(true);
  }

  async function handleSaveNewTreatment(treatment: CreateTreatmentRequest) {
    try {
      await createTreatment({ salonId: originalSalon.id, data: treatment });
      setAddTreatmentVisible(false);
      setToast("Treatment created successfully");
    } catch (error) {
      console.error("Error creating treatment:", error);
      setToast("Failed to create treatment");
    }
  }

  function handleCancelAddTreatment() {
    setAddTreatmentVisible(false);
  }

  async function handleDeleteSelected(selectedIds: string[]) {
    try {
      await Promise.all(
        selectedIds.map(id => deleteTreatment({ treatmentId: id }))
      );
      setToast("Treatments deleted successfully");
    } catch (error) {
      console.error("Error deleting treatments:", error);
      setToast("Error deleting treatments");
    }
  }

  function handleTreatmentClick(treatment: TreatmentData) {
    setSelectedTreatment(treatment);
  }

  function handleCloseTreatmentDetails() {
    setSelectedTreatment(null);
  }

  async function handleSaveTreatment(treatment: UpdateTreatmentRequest) {
    if (!selectedTreatment) return;
    
    try {
      await updateTreatment({ treatmentId: selectedTreatment.id, data: treatment });
      setSelectedTreatment(null);
      setToast("Treatment updated successfully");
    } catch (error) {
      console.error("Error updating treatment:", error);
      setToast("Failed to update treatment");
    }
  }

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
            onDeleteSelected={handleDeleteSelected}
            onTreatmentClick={handleTreatmentClick}
          />
          <AddTreatmentModal
            isOpen={addTreatmentVisible}
            onClose={handleCancelAddTreatment}
            onSave={handleSaveNewTreatment}
            isSaving={createStatus === "pending"}
          />
          <TreatmentDetailsModal
            isOpen={selectedTreatment !== null}
            onClose={handleCloseTreatmentDetails}
            onSave={handleSaveTreatment}
            isSaving={updateStatus === "pending"}
            treatment={selectedTreatment}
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
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </>
  );
};

export default Parent;