import { useMemo, useState } from "react";
import { useTreatments } from "../../hooks/queries/useTreatmentQuery";
import { OwnedSalonData } from "../../types/salon";
import StaffTreatmentSidebar from "./StaffTreatmentsSidebar";
import TreatmentsView from "./TreatmentsView";
import { TreatmentData } from "../../types/treatment";
import TreatmentEditor from "./TreatmentEditor";
import {
  useCreateTreatmentMutation,
  useUpdateTreatmentMutation,
  useDeleteTreatmentMutation,
} from "../../hooks/queries/useTreatmentQuery";
import AssignTreatmentsModal from "./AssignTreatmentsModal";
import { useUpdateStaffMutation } from "../../hooks/queries/useStaffQuery";
import Loading from "../ui/elements/Loading";
import { useLanguage } from "../../hooks/useTranslation";
import Error from "../ui/elements/Error";

type ParentProps = {
  salon: OwnedSalonData;
};

const Parent = ({ salon }: ParentProps) => {
  const { t } = useLanguage();
  const [activeStaffId, setActiveStaffId] = useState<string | null>(null);
  const [selectedTreatment, setSelectedTreatment] =
    useState<TreatmentData | null>(null);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const {
    data: treatments,
    isLoading: isTreatmentsLoading,
    error: treatmentsError,
  } = useTreatments(salon.id);

  const createMutation = useCreateTreatmentMutation();
  const updateMutation = useUpdateTreatmentMutation();
  const deleteMutation = useDeleteTreatmentMutation();
  const updateStaffMutation = useUpdateStaffMutation();

  const activeStaff = activeStaffId
    ? salon.staff.find((s) => s.id === activeStaffId)
    : null;

  const filteredTreatments = useMemo(() => {
    if (!activeStaffId) return treatments;
    const staff = salon.staff.find((s) => s.id === activeStaffId);
    if (!staff) return [];
    const staffTreatmentIds = staff.treatments.map((t) => t.id);
    return treatments!.filter((t) => staffTreatmentIds.includes(t.id));
  }, [treatments, activeStaffId, salon.staff]);

  if (isTreatmentsLoading || !treatments) {
    return <Loading />;
  }

  if (treatmentsError) {
    return <Error message={t('error_loading_treatments') + ': ' + treatmentsError.message} />;
  }

  const handleStaffToggle = (staffId: string | null) => {
    setActiveStaffId((prev) => (prev === staffId ? null : staffId));
  };

  const handleTreatmentClick = (treatment: TreatmentData) => {
    if (!activeStaffId) {
      setSelectedTreatment(treatment);
    }
  };

  const handleEditorSave = (data: Partial<TreatmentData>) => {
    if (selectedTreatment) {
      updateMutation.mutate({
        treatmentId: selectedTreatment.id,
        data: {
          ...selectedTreatment,
          ...data,
          isActive: true,
          categoryKey:
            (data.categoryKey ?? selectedTreatment.categoryKey) || "default",
        } as any,
      });
      setSelectedTreatment(null);
    } else {
      createMutation.mutate({
        salonId: salon.id,
        data: {
          ...data,
          categoryKey: data.categoryKey || "default",
          advancePayment: data.advancePayment || 0,
          subcategory: data.subcategory || "",
          defaultContractLocale: data.defaultContractLocale || "en",
          metadataJson: data.metadataJson || "{}",
          description: data.description || "",
          name: data.name || "",
          price: data.price || 0,
          duration: data.duration || 30,
        },
      });
    }
  };

  const handleEditorDelete = (treatmentId: string) => {
    deleteMutation.mutate({ treatmentId });
    setSelectedTreatment(null);
  };

  const handleEditorCancel = () => setSelectedTreatment(null);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 h-full overflow-hidden gap-4">
      <div className="hidden lg:block lg:col-span-2">
        <StaffTreatmentSidebar
          staffList={salon.staff}
          activeStaffId={activeStaffId}
          onStaffToggle={handleStaffToggle}
          treatments={treatments || []}
        />
      </div>
      <div className="lg:col-span-6">
        <TreatmentsView
          treatments={filteredTreatments!}
          onTreatmentClick={handleTreatmentClick}
          showAssignButton={!!activeStaffId}
          onAssignClick={() => setAssignModalOpen(true)}
        />
        {activeStaff && (
          <AssignTreatmentsModal
            isOpen={assignModalOpen}
            onClose={() => setAssignModalOpen(false)}
            treatments={treatments}
            staff={activeStaff}
            onSave={(treatmentIds) => {
              updateStaffMutation.mutate({
                staffId: activeStaff.id,
                data: {
                  name: activeStaff.name,
                  treatmentIds,
                  imageUrl: activeStaff.imageUrl,
                  color: activeStaff.color,
                },
              });
            }}
          />
        )}
      </div>
      <div className="lg:col-span-4">
        <TreatmentEditor
          salon={salon}
          treatment={selectedTreatment}
          onSave={handleEditorSave}
          onDelete={selectedTreatment ? handleEditorDelete : undefined}
          onCancel={handleEditorCancel}
        />
      </div>
    </section>
  );
};

export default Parent;
