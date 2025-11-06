import { useState } from "react";
import { DetailedSalonData } from "../../types/salon";
import { ScissorsIcon } from "@heroicons/react/24/solid";
import { useLanguage } from "../../hooks/useTranslation";
import { useTreatments } from "../../hooks/queries/useTreatmentQuery";
import GenericItemList, { ColumnConfig } from "../ui/lists/GenericItemList";
import { TreatmentData } from "../../types/treatment";
import { getCategoryName } from "../../utils/treatmentUtils";
import Searchbar from "../ui/elements/Searchbar";
import InputDropdown from "../ui/forms/inputs/InputDropdown";
import Loading from "../ui/elements/Loading";

interface TreatmentEditsProps {
  originalSalon: DetailedSalonData;
  onAddTreatment: () => void;
  onDeleteSelected: (selectedIds: string[]) => Promise<void>;
  onTreatmentClick: (treatment: TreatmentData) => void;
}

const TreatmentEdits = ({ originalSalon, onAddTreatment, onDeleteSelected, onTreatmentClick }: TreatmentEditsProps) => {
  const { t } = useLanguage();
  const { data: allTreatments = [], isLoading } = useTreatments(originalSalon.id);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTreatmentIds, setSelectedTreatmentIds] = useState<string[]>([]);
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
      sortable: true,
    },
    {
      key: 'categoryKey',
      label: t("category"),
      width: 'w-[160px]',
      render: (value) => getCategoryName(value, t),
      sortable: true,
    },
    {
      key: 'duration',
      label: t("duration"),
      width: 'w-[100px]',
      render: (value) => `${value * 15} min`,
      sortable: true,
    },
    {
      key: 'price',
      label: t("price"),
      width: 'w-[100px]',
      render: (value) => `€${value.toFixed(2)}`,
      sortable: true,
    },
  ];

  const handleDeleteSelected = () => {
    onDeleteSelected(selectedTreatmentIds);
    setSelectedTreatmentIds([]);
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <section className="flex flex-col h-full">
      <div className="flex items-center justify-between flex-shrink-0 mb-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <ScissorsIcon width={32} height={32} className="text-cal-orange" />
          <span>{t("treatment")}</span>
        </h2>
      </div>
      <div className="flex gap-2 flex-shrink-0 mb-4">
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
      <div className="flex-1 overflow-auto">
        <GenericItemList
          items={filteredTreatments}
          columns={treatmentColumns}
          isEditing={true}
          selectedItems={selectedTreatmentIds}
          onSelectionChange={setSelectedTreatmentIds}
          onAddItem={onAddTreatment}
          onDeleteSelected={handleDeleteSelected}
          onItemClick={onTreatmentClick}
          addButtonText={t("Add")}
          getItemId={(treatment) => treatment.id}
          title={t("treatment")}
          noItemsMessage={t("no_treatments_found")}
        />
      </div>
    </section>
  );
};

export default TreatmentEdits;