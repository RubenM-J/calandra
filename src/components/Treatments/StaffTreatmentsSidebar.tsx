import React, { useState } from "react";
import { StaffData } from "../../types/staff";
//import { Locale } from "date-fns";
//import { enGB, fr, nl } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../../hooks/useTranslation";
import { TreatmentData } from "../../types/treatment";

interface StaffTreatmentSidebarProps {
  staffList: StaffData[];
  activeStaffId: string | null;
  onStaffToggle: (staffId: string | null) => void;
  treatments: TreatmentData[];
}
/*
const localeMap: Record<string, Locale> = {
  en: enGB,
  fr: fr,
  nl: nl,
};
*/
const StaffTreatmentSidebar: React.FC<StaffTreatmentSidebarProps> = ({
  staffList,
  activeStaffId,
  onStaffToggle,
  treatments,
}) => {
  const [isStaffSectionExpanded] = useState(true);
  const { t } = useLanguage();
  //const baseLang = currentLanguage.split(/[-_]/)[0];
  //const locale = localeMap[baseLang] || enGB;

  const allTreatmentsCount = treatments.length;

  return (
    <div className="bg-white rounded-[28px] p-1 flex flex-col h-full overflow-hidden">
      <div className="border-b border-gray-100">
        <AnimatePresence>
          {isStaffSectionExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 space-y-3 pt-4">
                <div className="space-y-3">
                  <div
                    key="all-treatments"
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl"
                  >
                    <button
                      onClick={() => onStaffToggle(null)}
                      className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all duration-200 ${
                        activeStaffId === null
                          ? "bg-cal-orange text-white"
                          : "bg-gray-300 hover:bg-gray-400"
                      }`}
                    >
                      {activeStaffId === null && (
                        <svg
                          className="w-4 h-4"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className={`font-medium text-sm truncate transition-colors duration-300 ${
                            activeStaffId === null
                              ? "text-gray-900"
                              : "text-gray-400"
                          }`}
                        >
                          {t ? t("all_treatments") : "All Treatments"}
                        </div>
                        <div
                          className={`text-xs font-medium transition-colors duration-300 ${
                            activeStaffId === null
                              ? "text-gray-500"
                              : "text-gray-300"
                          }`}
                        >
                          {allTreatmentsCount}
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5 shadow-inner">
                        <div
                          className="h-2.5 rounded-full transition-all duration-500 shadow-sm"
                          style={{
                            backgroundColor:
                              activeStaffId === null
                                ? "#f97316"
                                : "transparent",
                            width: activeStaffId === null ? "100%" : "0%",
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {staffList.map((staff) => {
                    const isActive = activeStaffId === staff.id;
                    const treatmentCount = staff.treatments.length;
                    return (
                      <div
                        key={staff.id}
                        className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl"
                      >
                        <button
                          onClick={() =>
                            onStaffToggle(isActive ? null : staff.id)
                          }
                          className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all duration-200 ${
                            isActive
                              ? "bg-cal-orange text-white"
                              : "bg-gray-300 hover:bg-gray-400"
                          }`}
                        >
                          {isActive && (
                            <svg
                              className="w-4 h-4"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-2">
                            <div
                              className={`font-medium text-sm truncate transition-colors duration-300 ${
                                isActive ? "text-gray-900" : "text-gray-400"
                              }`}
                            >
                              {staff.name}
                            </div>
                            <div
                              className={`text-xs font-medium transition-colors duration-300 ${
                                isActive ? "text-gray-500" : "text-gray-300"
                              }`}
                            >
                              {treatmentCount}
                            </div>
                          </div>

                          <div className="w-full bg-gray-200 rounded-full h-2.5 shadow-inner">
                            <div
                              className="h-2.5 rounded-full transition-all duration-500 shadow-sm"
                              style={{
                                backgroundColor: isActive
                                  ? staff.color || "#f97316"
                                  : "transparent",
                                width: isActive ? "100%" : "0%",
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default StaffTreatmentSidebar;
