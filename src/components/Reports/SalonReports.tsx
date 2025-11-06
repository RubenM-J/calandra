import React, { useState } from "react";
import { Report } from "../../types/report";
import { SparklesIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import Loading from "../ui/elements/Loading";
import Pagination from "../ui/elements/Pagination";
import ReportCard from "./ReportCard";
import { useLanguage } from "../../hooks/useTranslation";
import dayjs from "dayjs";
import DatePicker from "../ui/prompt/DatePicker";
import Error from "../ui/elements/Error";

interface SalonReportsProps {
  reports: Report[];
  handleSearch: (startDate: string, endDate: string) => void;
  loading: boolean;
  error: any;
  totalCount?: number;
  pageSize?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  onReportSelect: (report: Report) => void;
}

const SalonReports: React.FC<SalonReportsProps> = ({ 
  reports, 
  handleSearch, 
  loading, 
  error, 
  totalCount = 0,
  pageSize = 10,
  currentPage = 0,
  onPageChange,
  onPageSizeChange,
  onReportSelect
}) => {
    const [startDate, setStartDate] = useState<string>("");
    const [endDate, setEndDate] = useState<string>("");
    const { t } = useLanguage();

  if (loading) {
    return <Loading />;
  }

  if (reports.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow p-6 text-center">
        <SparklesIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">{t("no_reports_found")}</h3>
        <p className="text-gray-600">{t("no_reports_created")}</p>
      </div>
    );
  }

  if (error) {
    return <Error message={t("error_loading_reports")} />;
  }

    const sortedReports = reports.sort((a, b) => {
    const aTime = dayjs(a.createdDate).valueOf();
    const bTime = dayjs(b.createdDate).valueOf();
    return bTime - aTime;
  });

  return (
    <div className="space-y-4">
        <div className="bg-white rounded-xl shadow p-6 mb-3 flex gap-4">
            <div className="flex flex-col">
                <DatePicker
                    value={startDate}
                    onChange={setStartDate}
                    placeholder={t("start_date")}
                    className="border border-gray-300 rounded-md px-3 py-2 h-10 w-40 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-cal-orange focus:border-transparent"
                />
            </div>
            <div className="flex flex-col">
                <DatePicker
                    value={endDate}
                    onChange={setEndDate}
                    placeholder={t("end_date")}
                    className="border border-gray-300 rounded-md px-3 py-2 h-10 w-40 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-cal-orange focus:border-transparent"
                />
            </div>
            <div className="flex flex-col justify-end">
                <button
                    type="button"
                    onClick={() => handleSearch(startDate, endDate)}
                    className="bg-cal-orange hover:bg-cal-orange-700 text-white px-4 py-2 h-10 rounded-md text-sm font-medium transition-colors duration-200 flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-cal-orange focus:ring-offset-2"
                >
                    <MagnifyingGlassIcon className="h-4 w-4" />
                    <span>{t("search")}</span>
                </button>
            </div>
        </div>
      <div className="bg-white rounded-xl shadow p-6">
        <div className="space-y-3">
          {sortedReports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              onReportSelect={onReportSelect}
            />
          ))}
        </div>
        <Pagination
          totalCount={totalCount}
          pageSize={pageSize}
          currentPage={currentPage}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </div>
    </div>
  );
};

export default SalonReports;