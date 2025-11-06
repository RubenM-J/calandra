import React, { useMemo, useState } from "react";
import { TreatmentData } from "../../types/treatment";
import { STATIC_CATEGORIES } from "../../constants/categories";
import { useLanguage } from "../../hooks/useTranslation";
import { ClockIcon } from "@heroicons/react/24/outline";

export interface TreatmentsViewProps {
  treatments: TreatmentData[];
  onTreatmentClick?: (treatment: TreatmentData) => void;
  showAssignButton?: boolean;
  onAssignClick?: () => void;
}

const TreatmentsView: React.FC<TreatmentsViewProps> = ({
  treatments,
  onTreatmentClick,
  showAssignButton,
  onAssignClick,
}) => {
  const { t } = useLanguage();
  const [search, setSearch] = useState<string>("");
  const [filterCategory, setFilterCategory] = useState<string>("");

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    return treatments.filter((tr) => {
      if (filterCategory && (tr.categoryKey || "") !== filterCategory)
        return false;
      if (!s) return true;
      return (tr.name || "").toLowerCase().includes(s);
    });
  }, [treatments, search, filterCategory]);

  return (
    <section className="space-y-4">
      <div className="bg-white rounded-[28px] p-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4 gap-4">
          <h2 className="text-xl font-semibold m-0">
            {t && (t("treatment") as string)}
          </h2>

          <div className="flex items-center gap-3 ml-4 flex-1">
            <input
              type="text"
              aria-label="Search treatments"
              placeholder={
                t ? (t("search") as string) || "Search..." : "Search..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full max-w-md px-3 py-2 border border-gray-200 rounded-lg shadow-sm"
            />

            <select
              aria-label="Filter by category"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg bg-white"
            >
              <option value="">
                {t && (t("all_categories") as string) || "All categories"}
              </option>
              {STATIC_CATEGORIES.map((cat) => (
                <option key={cat.key} value={cat.key}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {showAssignButton && (
            <button
              className="bg-cal-orange text-white px-4 py-2 rounded-lg"
              onClick={onAssignClick}
            >
              {t ? (t("assign") as string) || (t("Add") as string) : "Assign"}
            </button>
          )}
        </div>

        <div
          className="overflow-y-auto pr-2"
          style={{ maxHeight: "calc(100vh - 220px)" }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.length === 0 ? (
              <div className="text-gray-400">{t('no_treatments_found')}</div>
            ) : (
              filtered.map((treatment) => (
                <div
                  key={treatment.id}
                  className="bg-white rounded-xl shadow border border-gray-100 p-6 min-h-[160px] relative cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() =>
                    onTreatmentClick && onTreatmentClick(treatment)
                  }
                >

                  <div className="font-semibold text-lg text-gray-900 mb-1">
                    {treatment.name}
                  </div>

                  <div className="flex items-center gap-2 mb-3 text-gray-700 text-sm">
                    <span className="text-gray-500">€</span>
                    <span className="font-medium">{treatment.price}</span>
                    <span className="mx-2 text-gray-400">•</span>
                    <ClockIcon className="h-4 w-4 text-gray-500" />
                    <span>{treatment.duration}min</span>
                  </div>

                  <div
                    className="text-gray-500 text-sm"
                    style={{
                      display: "-webkit-box",
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {treatment.description ||
                      t('default_treatment_description')}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TreatmentsView;
