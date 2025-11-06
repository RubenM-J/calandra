import React, { useState } from "react";
import { StaffData, StaffRequest } from "../../types/staff";
import { useUpdateStaffMutation, useCreateStaffMutation, useDeleteStaffMutation, useUpdateStaffHoursMutation } from "../../hooks/queries/useStaffQuery";
import Toast from "../ui/toast/Toast";
import { DetailedSalonData } from "../../types/salon";
import StaffHoursEdit, { StaffHours } from "./StaffHoursEdit";
import StaffTreatmentEdit from "./StaffTreatmentEdit";
import { useStaffAgenda } from "../../hooks/queries/useAgendaQuery";
import { useProfile } from "../../hooks/queries/useProfileQuery";
import { useTreatments } from "../../hooks/queries/useTreatmentQuery";
import { t } from "i18next";
import { UserGroupIcon } from "@heroicons/react/24/solid";
import AddButton from "../ui/buttons/AddButton";
import ConfirmDeleteModal from "../ui/prompt/ConfirmDeleteModal";
import CreateForm from "../ui/forms/CreateForm";
import { UserPlusIcon } from "@heroicons/react/24/outline";
import ColorPicker from "../ui/prompt/ColorPicker";
import FormWrapper from "../ui/wrappers/FormWrapper";
import CancelButton from "../ui/buttons/CancelButton";
import SubmitButton from "../ui/buttons/SubmitButton";
import ButtonWrapper from "../ui/wrappers/ButtonWrapper";
import InputText from "../ui/forms/inputs/InputText";
import InputDropdown from "../ui/forms/inputs/InputDropdown";

type StaffEditsProps = {
    originalSalon: DetailedSalonData;
};

const StaffEdits: React.FC<StaffEditsProps> = ({ originalSalon }) => {
  const { data: profile } = useProfile();
  const staffList: StaffData[] = profile?.ownedSalon?.staff || originalSalon.staff || [];
  const [selectedId, setSelectedId] = useState<string>(staffList[0]?.id ?? "");
  const { mutateAsync: updateStaff, status } = useUpdateStaffMutation();
  const { mutateAsync: createStaff, status: createStatus } = useCreateStaffMutation();
  const { mutateAsync: deleteStaff, status: deleteStatus } = useDeleteStaffMutation();
  const { mutateAsync: updateStaffHours } = useUpdateStaffHoursMutation();
  const [toast, setToast] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStaff, setNewStaff] = useState<StaffRequest>({
    name: "",
    color: "#000000",
    treatmentIds: [],
    imageUrl: ""
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showHoursModal, setShowHoursModal] = useState(false);
  const [showTreatmentsModal, setShowTreatmentsModal] = useState(false);
  const [staffHours, setStaffHours] = useState<StaffHours | undefined>(undefined);
  const [hoursStaffId, setHoursStaffId] = useState<string | null>(null);

  const { data: allTreatments = [] } = useTreatments(originalSalon.id);

  const staff = staffList.find((s) => s.id === selectedId);
  const [formState, setFormState] = useState(() =>
    staff
      ? {
          name: staff.name,
          color: staff.color || "#000000",
          treatmentIds: staff.treatments.map((t) => t.id),
        }
      : { name: "", color: "#000000", treatmentIds: [] }
  );

  const handleSelectStaff = (id: string) => {
    setSelectedId(id);
    const selected = staffList.find((s) => s.id === id);
    if (selected) {
      setFormState({
        name: selected.name,
        color: selected.color || "#000000",
        treatmentIds: selected.treatments.map((t) => t.id),
      });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staff) return;
    const request: StaffRequest = {
      name: formState.name,
      treatmentIds: formState.treatmentIds,
      imageUrl: staff.imageUrl,
      color: formState.color,
    };
    onSave(staff.id, request);
  };

  const onSave = async (id: string, req: StaffRequest) => {
    try {
      await updateStaff({ staffId: id, data: req });
      setToast(t("staff_updated"));
    } catch (error) {
      setToast(t("staff_save_error"));
      console.error(error);
    }
  };

  const handleNewStaffChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewStaff((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Adding new staff:", originalSalon);
    await createStaff({ salonId: originalSalon.id, data: newStaff });
    setShowAddModal(false);
    setNewStaff({ name: "", color: "#000000", treatmentIds: [], imageUrl: "" });
    setToast(t("staff_created"));
  };

  const handleDeleteStaff = async () => {
    if (!staff) return;
    setShowDeleteConfirm(true);
  };

  const confirmDeleteStaff = async () => {
    if (!staff) return;
    await deleteStaff({ staffId: staff.id });
    setToast(t("staff_removed"));
    setShowDeleteConfirm(false);
    const remaining = staffList.filter((s) => s.id !== staff.id);
    if (remaining.length > 0) {
      setSelectedId(remaining[0].id);
      setFormState({
        name: remaining[0].name,
        color: remaining[0].color || "#000000",
        treatmentIds: remaining[0].treatments.map((t) => t.id),
      });
    } else {
      setSelectedId("");
      setFormState({ name: "", color: "#000000", treatmentIds: [] });
    }
  };

  const handleEditHours = () => {
    if (staff) setHoursStaffId(staff.id);
    setShowHoursModal(true);
  };

  const handleSaveHours = async (hours: StaffHours) => {
    if (!staff) return;
    const workingHours = Object.entries(hours)
      .filter(([_, { off }]) => !off)
      .map(([day, { start, end }]) => ({ day, openTime: start, closeTime: end }));
    try {
      await updateStaffHours({ staffId: staff.id, workingHours });
      setStaffHours(hours);
      setShowHoursModal(false);
      setToast(t("workinghours_saved"));
    } catch (e) {
      setToast(t("workinghours_error"));
    }
  };

  const handleCancelHours = () => {
    setShowHoursModal(false);
  };

  const handleEditTreatments = () => {
    setShowTreatmentsModal(true);
  };

  const handleSaveTreatments = async (treatmentIds: string[]) => {
    if (!staff) return;
    const request: StaffRequest = {
      name: staff.name,
      treatmentIds,
      imageUrl: staff.imageUrl,
      color: staff.color,
    };
    try {
      await updateStaff({ staffId: staff.id, data: request });
      setToast(t("staff_updated"));
    } catch (error) {
      setToast(t("staff_save_error"));
      console.error(error);
    }
  };

  const handleCancelTreatments = () => {
    setShowTreatmentsModal(false);
  };

  const { data: agendaData, isLoading: _isAgendaLoading } = useStaffAgenda(hoursStaffId || undefined);

  const getInitialHours = () => {
    if (!agendaData || !agendaData.workingHours) return staffHours;
    const apiHours = agendaData.workingHours;
    const daysOfWeek = [
      t("monday"),
      t("tuesday"),
      t("wednesday"),
      t("thursday"),
      t("friday"),
      t("saturday"),
      t("sunday"),
    ];
    const result: StaffHours = {};
    daysOfWeek.forEach((day) => {
      const found = apiHours.find((h: any) => h.day === day);
      if (found) {
        result[day] = {
          start: found.openTime || "09:00",
          end: found.closeTime || "17:00",
          off: false,
        };
      } else {
        result[day] = { start: "09:00", end: "17:00", off: true };
      }
    });
    return result;
  };

  if (!staff) return <p>{t("no_staff_selected")}</p>;

  return (
    <section className="space-y-4">
      {toast && (
        <Toast
          message={toast}
          onClose={() => setToast(null)}
          duration={3000}
        />
      )}
      <ConfirmDeleteModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={confirmDeleteStaff}
        title={t("staff_delete")}
        message={t("confirm")}
        isDeleting={deleteStatus === "pending"}
        deleteButtonText={t("delete")}
      />
      {showHoursModal && staff && (
        <StaffHoursEdit
          staff={staff}
          initialHours={getInitialHours()}
          onSave={handleSaveHours}
          onCancel={handleCancelHours}
        />
      )}
      {showTreatmentsModal && staff && (
        <StaffTreatmentEdit
          staff={staff}
          allTreatments={allTreatments}
          onSave={handleSaveTreatments}
          onCancel={handleCancelTreatments}
        />
      )}

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <UserGroupIcon width={32} height={32} className="text-cal-orange" />
          <span>{t("staff")}</span>
        </h2>
        <AddButton onClick={() => setShowAddModal(true)} text={t("add")} />
      </div>
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="sm:hidden">
          <InputDropdown
            label={t("select_staff")}
            value={selectedId}
            onChange={handleSelectStaff}
          >
            {staffList.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </InputDropdown>
        </div>
        <div className="hidden sm:block lg:w-1/3">
          <div className="space-y-2">
            {staffList.map((s) => (
              <div
                key={s.id}
                onClick={() => handleSelectStaff(s.id)}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors duration-150 select-none
                  ${
                    s.id === selectedId
                      ? "bg-cal-orange/10 text-cal-orange border border-cal-orange/20"
                      : "hover:bg-gray-50 text-gray-700 border border-transparent"
                  }`}
              >
                <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ background: s.color || '#888' }} />
                <span className="font-medium truncate">{s.name}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="w-full lg:w-2/3">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div className="space-y-3 sm:space-y-4">
              <InputText
                label={t("name")}
                value={formState.name}
                onChange={() => handleChange}
                required
              />
              <ColorPicker
                value={formState.color || "#000000"}
                onChange={(e) => setFormState(prev => ({ ...prev, color: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="submit"
                className="py-2 px-4 rounded-full bg-orange-500 text-white font-semibold hover:bg-orange-600 transition disabled:opacity-60"
                disabled={status === "pending"}
              >
                {status === "pending" ? t("saving") : t("save")}
              </button>
              <button
                type="button"
                className="py-2 px-4 rounded-full bg-orange-100 text-orange-600 font-semibold hover:bg-orange-200 transition"
                onClick={handleEditHours}
              >
                {t("workinghours_edit")}
              </button>
              <button
                type="button"
                className="py-2 px-4 rounded-full bg-orange-100 text-orange-600 font-semibold hover:bg-orange-200 transition"
                onClick={handleEditTreatments}
              >
                {t("treatments_edit")}
              </button>
              <button
                type="button"
                className="py-2 px-4 rounded-full bg-red-100 text-red-600 font-semibold hover:bg-red-200 transition disabled:opacity-60"
                disabled={deleteStatus === "pending"}
                onClick={handleDeleteStaff}
              >
                {deleteStatus === "pending" ? t("deleting") : t("delete")}
              </button>
            </div>
          </form>
        </div>
      </div>
      <CreateForm
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={t("new_staff")}
        icon={<UserPlusIcon/>}
        maxWidth="max-w-sm sm:max-w-md"
      >
        <FormWrapper onSubmit={handleAddStaff}>
          <InputText
            label={t("name")}
            value={newStaff.name}
            onChange={() => handleNewStaffChange}
            required
          />
          <ColorPicker
            value={newStaff.color || "#000000"}
            onChange={(e) => setNewStaff(prev => ({ ...prev, color: e.target.value }))}
          />
          <ButtonWrapper>
            <CancelButton onClick={() => setShowAddModal(false)} />
            <SubmitButton disabled={createStatus === "pending"} text={createStatus === "pending" ? t("pending") : t("add")} />
          </ButtonWrapper>
        </FormWrapper>
      </CreateForm>
    </section>
  );
};

export default StaffEdits;