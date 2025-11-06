import React from "react";
import { Report } from "../../types/report";
import { CalendarDaysIcon, UserIcon } from "@heroicons/react/24/outline";
import { useLanguage } from "../../hooks/useTranslation";

interface ReportCardProps {
  report: Report;
  onReportSelect: (report: Report) => void;
  className?: string;
}

const ReportCard: React.FC<ReportCardProps> = ({
  report,
  onReportSelect,
  className = "",
}) => {
  const { t } = useLanguage();
  
  return (
    <div 
      className={`border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-all duration-200 hover:shadow-md hover:border-cal-orange/50 ${className}`}
      onClick={() => onReportSelect(report)}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <div className="flex items-center space-x-1 text-sm text-gray-600">
              <CalendarDaysIcon className="h-4 w-4" />
              <span>
                {report.appointmentDate}
              </span>
            </div>
            <div className="flex items-center space-x-1 text-sm text-gray-600">
              <UserIcon className="h-4 w-4" />
              <span>{report.clientName}</span>
            </div>
          </div>

          <h4 className="font-medium text-gray-900 mb-1">{report.treatmentName}</h4>
          <p className="text-sm text-gray-600 mb-2">{t("staff")}: {report.staffName}</p>

          {report.clientGoal && (
            <div className="mb-2">
              <span className="text-xs font-medium text-gray-700">{t("goal")}: </span>
              <span className="text-xs text-gray-600">{report.clientGoal}</span>
            </div>
          )}

          {report.notes && (
            <div className="mb-2">
              <span className="text-xs font-medium text-gray-700">{t("notes")}: </span>
              <span className="text-xs text-gray-600">{report.notes}</span>
            </div>
          )}

          {report.productsNeeded && (
            <div className="mb-2">
              <span className="text-xs font-medium text-gray-700">{t("products")}: </span>
              <span className="text-xs text-gray-600">
                {(() => {
                  if (typeof report.productsNeeded === 'string') {
                    return report.productsNeeded;
                  }

                  if (Array.isArray(report.productsNeeded)) {
                    return report.productsNeeded
                      .map((product: any) => {
                        const name = product.productVariantName || product.name || 'Unknown Product';
                        const quantity = product.quantity || product.amountUsed;
                        return quantity ? `${name} (${quantity})` : name;
                      })
                      .join(', ');
                  }

                  const product = report.productsNeeded as any;
                  const name = product.productVariantName || product.name || 'Unknown Product';
                  const quantity = product.quantity || product.amountUsed;
                  return quantity ? `${name} (${quantity})` : name;
                })()}
              </span>
            </div>
          )}
        </div>
        <div className="text-right">
          <div className="text-lg font-semibold text-cal-orange">
            €{report.appointmentPrice.toFixed(2)}
          </div>
          <div className="text-xs text-gray-500">
            {t("created")} {report.createdDate}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportCard;