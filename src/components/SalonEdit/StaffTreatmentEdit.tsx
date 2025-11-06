import React, { useState } from "react";
import { StaffData } from "../../types/staff";
import { TreatmentData } from "../../types/treatment";
import CreateForm from "../ui/forms/CreateForm";
import { WrenchScrewdriverIcon } from "@heroicons/react/24/outline";
import SubmitButton from "../ui/buttons/SubmitButton";
import CancelButton from "../ui/buttons/CancelButton";
import { useLanguage } from "../../hooks/useTranslation";
import FormWrapper from "../ui/wrappers/FormWrapper";
import ButtonWrapper from "../ui/wrappers/ButtonWrapper";
import GenericItemList, { ColumnConfig } from "../ui/lists/GenericItemList";
import { getCategoryName } from "../../utils/treatmentUtils";
import InputDropdown from "../ui/forms/inputs/InputDropdown";
import Searchbar from "../ui/elements/Searchbar";

interface StaffTreatmentEditProps {
  staff: StaffData;
  allTreatments: TreatmentData[];
  onSave: (treatmentIds: string[]) => void;
  onCancel: () => void;
}

const StaffTreatmentEdit: React.FC<StaffTreatmentEditProps> = ({ 
  staff, 
  allTreatments, 
  onSave, 
  onCancel 
}) => {
  const { t } = useLanguage();
  const [selectedTreatmentIds, setSelectedTreatmentIds] = useState<string[]>(
    staff.treatments.map(t => t.id)
  );
  const [originalTreatmentIds] = useState<string[]>(
    staff.treatments.map(t => t.id)
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const categories = Array.from(new Set(allTreatments.map(t => t.categoryKey || "other")));
  const filteredTreatments = allTreatments.filter(treatment => {
    if (selectedCategory !== "all" && (treatment.categoryKey || "other") !== selectedCategory) {
      return false;
    }
    
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return treatment.name.toLowerCase().includes(query) ||
           treatment.categoryKey?.toLowerCase().includes(query) ||
           treatment.subcategory?.toLowerCase().includes(query);
  });

  const treatmentColumns: ColumnConfig<TreatmentData>[] = [
    {
      key: 'name',
      label: t("name"),
      width: 'w-[240px]',
      maxWidth: 'max-w-[240px]',
    },
    {
      key: 'categoryKey',
      label: t("category"),
      width: 'w-[160px]',
      render: (value) => getCategoryName(value, t),
    },
    {
      key: 'duration',
      label: t("duration"),
      width: 'w-[100px]',
      render: (value) => `${value * 15} min`,
    },
    {
      key: 'price',
      label: t("price"),
      width: 'w-[100px]',
      render: (value) => `€${value.toFixed(2)}`,
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(selectedTreatmentIds);
    onCancel();
  };

  const hasChanges = () => {
    return JSON.stringify(selectedTreatmentIds.sort()) !== JSON.stringify(originalTreatmentIds.sort());
  };

  return (
    <CreateForm
      open={true}
      onClose={onCancel}
      title={`${t("treatment")} - ${staff.name}`}
      icon={<WrenchScrewdriverIcon className="h-6 w-6 text-white" />}
      maxWidth="max-w-2xl"
    >
      <FormWrapper onSubmit={handleSubmit}>
        <div className="mb-4 flex gap-2">
          <Searchbar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={t("search")}
            className="flex-1"
          />
          <InputDropdown
            value={selectedCategory}
            onChange={setSelectedCategory}
            className="min-w-[200px]"
          >
            <option value="all">All</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {getCategoryName(category, t)}
              </option>
            ))}
          </InputDropdown>
        </div>
        <GenericItemList
          items={filteredTreatments}
          columns={treatmentColumns}
          isEditing={true}
          selectedItems={selectedTreatmentIds}
          onSelectionChange={setSelectedTreatmentIds}
          getItemId={(treatment) => treatment.id}
          title={t("treatment")}
          noItemsMessage="No treatments found"
        />
        <ButtonWrapper>
          <CancelButton onClick={onCancel} />
          <SubmitButton text={t("save")} disabled={!hasChanges()} />
        </ButtonWrapper>
      </FormWrapper>
    </CreateForm>
  );
};

export default StaffTreatmentEdit;
