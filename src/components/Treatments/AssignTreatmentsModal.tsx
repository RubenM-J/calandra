import React, { useState, useEffect, useMemo } from "react";
import { TreatmentData } from "../../types/treatment";
import { StaffData } from "../../types/staff";
import { useLanguage } from "../../hooks/useTranslation";

interface AssignTreatmentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  treatments: TreatmentData[];
  staff: StaffData;
  onSave: (treatmentIds: string[]) => void;
}

const AssignTreatmentsModal: React.FC<AssignTreatmentsModalProps> = ({
  isOpen,
  onClose,
  treatments,
  staff,
  onSave,
}) => {
  const { t } = useLanguage();
  const [selected, setSelected] = useState<string[]>(
    staff.treatments.map((t) => t.id)
  );
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("");

  useEffect(() => {
    setSelected(staff.treatments.map((t) => t.id));
  }, [staff]);

  const categoryKeys = useMemo(() => {
    const keys = treatments.map((t) => t.categoryKey).filter(Boolean);
    return Array.from(new Set(keys));
  }, [treatments]);

  const filteredTreatments = useMemo(() => {
    return treatments.filter((t) => {
      const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category ? t.categoryKey === category : true;
      return matchesSearch && matchesCategory;
    });
  }, [treatments, search, category]);

  const handleSave = () => {
    onSave(selected);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-2xl">
        <h2 className="text-xl font-semibold mb-4">
          {t('assign_treatments_to')} {staff.name}
        </h2>
        <div className="flex gap-4 mb-4">
          <input
            type="text"
            placeholder={t('search_by_name')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">{t('all_categories')}</option>
            {categoryKeys.map((key) => (
              <option key={key as string} value={key as string}>
                {key}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {filteredTreatments.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`border-2 rounded-lg px-4 py-3 text-left transition-all focus:outline-none ${
                selected.includes(t.id)
                  ? "border-green-500 bg-green-50"
                  : "border-gray-200"
              }`}
              onClick={() =>
                setSelected((prev) =>
                  prev.includes(t.id)
                    ? prev.filter((tid) => tid !== t.id)
                    : [...prev, t.id]
                )
              }
            >
              <div className="font-medium">{t.name}</div>
              <div className="text-xs text-gray-500">
                €{t.price} &middot; {t.duration} min
              </div>
            </button>
          ))}
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded bg-gray-200">
            {t('cancel')}
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded bg-blue-600 text-white"
          >
            {t('save')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssignTreatmentsModal;
