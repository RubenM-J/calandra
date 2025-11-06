import { BuildingStorefrontIcon, UsersIcon, CalendarIcon } from "@heroicons/react/24/outline";
import { BuildingStorefrontIcon as BuildingStorefrontIconSolid } from "@heroicons/react/24/solid";
import { UsersIcon as UsersIconSolid } from "@heroicons/react/24/solid";
import { CalendarIcon as CalendarIconSolid } from "@heroicons/react/24/solid";
import { OwnedSalonData } from "../../types/salon";
import { Report, ReportRequest } from "../../types/report";
import { ProductsMenu } from "../Products/ProductsMenu";
import { useState } from "react";
import { useReportsQuery, useCreateReportMutation, useUpdateReportMutation } from "../../hooks/queries/useReportsQuery";
import SalonReports from "./SalonReports";
import AddButton from "../ui/buttons/AddButton";
import ReportCreateModal from "./ReportCreateModal";
import ReportDetailsModal from "./ReportDetailsModal";
import { useLanguage } from "../../hooks/useTranslation";
import dayjs from "dayjs";

type ParentProps = {
  salon: OwnedSalonData;
  showToast: (message: string) => void;
};

const Parent = ({ salon, showToast }: ParentProps) => {
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [currentPage, setCurrentPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [searchParams, setSearchParams] = useState<{startDate?: string; endDate?: string;}>({});
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const { t } = useLanguage();
    const { data: reportsData, isLoading: reportsLoading, error } = useReportsQuery({ 
        salonId: salon.id,
        startDate: searchParams.startDate,
        endDate: searchParams.endDate,
        pageNumber: currentPage,
        pageSize: pageSize
    });
    
    const createReportMutation = useCreateReportMutation();
    const updateReportMutation = useUpdateReportMutation();
    
    const menuItems = [
        {
            label: t("salon"),
            outlineIcon: (cls: string) => <BuildingStorefrontIcon className={cls + " text-gray-400"} />,
            solidIcon: (cls: string) => <BuildingStorefrontIconSolid className={cls + " text-white"} />,
        },
        {
            label: t("employee"),
            outlineIcon: (cls: string) => <UsersIcon className={cls + " text-gray-400"} />,
            solidIcon: (cls: string) => <UsersIconSolid className={cls + " text-white"} />,
        },
        {
            label: t("appointments"),
            outlineIcon: (cls: string) => <CalendarIcon className={cls + " text-gray-400"} />,
            solidIcon: (cls: string) => <CalendarIconSolid className={cls + " text-white"} />,
        },
    ];

    const handleSearch = (searchStartDate: string, searchEndDate: string) => {
        const formatDateToMidnight = (dateString: string) => {
            if (!dateString) return undefined;
            return dayjs(dateString).startOf('day').toISOString();
        };
        setSearchParams({
            startDate: formatDateToMidnight(searchStartDate),
            endDate: formatDateToMidnight(searchEndDate)
        });
        setCurrentPage(0);
    };

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    const handlePageSizeChange = (newPageSize: number) => {
        setPageSize(newPageSize);
        setCurrentPage(0);
    };

    const handleAddReport = () => {
        setIsCreateModalOpen(true);
    };

    const handleReportSelect = (report: Report) => {
        setSelectedReport(report);
    };

    const handleReportCreate = async (data: any) => {
        try {
            await createReportMutation.mutateAsync({
                appointmentId: data.appointmentId,
                reportData: {
                    clientGoal: data.clientGoal,
                    notes: data.notes,
                    productVariantsUsed: data.productVariantsUsed
                }
            });

            showToast(t("report_created_success"));
            setIsCreateModalOpen(false);
        } catch (e: any) {
            if (e.status === 409) {
                showToast(t("report_already_exists"));
                setIsCreateModalOpen(false);
            } else {
                showToast(t("report_creation_failed"));
                setIsCreateModalOpen(false);
            }
        }
    };

    const handleReportSave = async (reportId: string, updatedReport: ReportRequest) => {
        try {
            const currentReport = reportsData?.items?.find((r: any) => r.id === reportId);
            if (!currentReport) {
                showToast(t("report_update_failed"));
                throw new Error("Report not found");
            }

            await updateReportMutation.mutateAsync({
                reportId,
                reportData: updatedReport
            });
            showToast(t("report_updated_success"));
            setSelectedReport(null);
        } catch (error) {
            showToast(t("report_update_failed"));
            throw error;
        }
    };

    return (
        <section>
            <div className="bg-white rounded-[28px] h-full flex flex-col p-0">
                <div className="flex justify-between border-b border-gray-100 pb-4 px-4 pt-4">
                    <h2 className="text-xl font-semibold m-0">{t("report")}</h2>
                    <AddButton 
                        onClick={handleAddReport}
                        text={t("add_report")}
                    />
                </div>
                <div className="flex flex-col sm:flex-row flex-1 min-h-0">
                    <ProductsMenu
                        menuItems={menuItems}
                        selectedIndex={selectedIndex}
                        setSelectedIndex={setSelectedIndex}
                        loadingProducts={reportsLoading}
                    />
                    <div className="flex-1 p-4 bg-cal-pagebg">
                        {selectedIndex === 0 && (
                            <SalonReports
                                reports={reportsData?.items || []}
                                handleSearch={handleSearch}
                                loading={reportsLoading}
                                error={error}
                                totalCount={reportsData?.totalCount || 0}
                                pageSize={pageSize}
                                currentPage={currentPage}
                                onPageChange={handlePageChange}
                                onPageSizeChange={handlePageSizeChange}
                                onReportSelect={(report) => handleReportSelect(report)}
                            />
                        )}
                        {selectedIndex === 1 && (
                            <div>{t("employee_reports_coming_soon")}</div>
                        )}
                        {selectedIndex === 2 && (
                            <div>{t("appointment_reports_coming_soon")}</div>
                        )}
                    </div>
                </div>
            </div>
            {selectedReport && (
                <ReportDetailsModal
                    report={selectedReport}
                    onClose={() => setSelectedReport(null)}
                    onReportSave={handleReportSave}
                />
            )}
            <ReportCreateModal
                open={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSubmit={handleReportCreate}
            />
        </section>
    );
};

export default Parent;
