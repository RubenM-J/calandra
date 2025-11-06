import React, { useEffect, useRef, useState } from "react";
import { useInactiveClientsQuery } from "../../../hooks/queries/useClientQuery";
import ClientsView from "../ClientsView";
import { PagedResult } from "../../../types/generic";
import { useLanguage } from "../../../hooks/useTranslation";
import { Client } from "../../../types/client";

interface InactiveClientsTabProps {
  salonId: string;
  onSelect?: (client: Client) => void;
}

const InactiveClientsTab: React.FC<InactiveClientsTabProps> = ({
  salonId,
  onSelect,
}) => {
  const { t } = useLanguage();

  const [daysInactiveInput, setDaysInactiveInput] = useState<string>("30");

  const [daysInactive, setDaysInactive] = useState<number>(30);

  const [page, setPage] = useState<number>(0);

  const [pageInput, setPageInput] = useState<string>("1");

  const [pageSize, setPageSize] = useState<number>(20);

  useEffect(() => {
    const id = setTimeout(() => {
      const trimmed = daysInactiveInput.trim();
      const parsed = trimmed === "" ? 0 : Number(trimmed);
      setDaysInactive(
        Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0
      );

      setPage(0);
      setPageInput("1");
    }, 800);
    return () => clearTimeout(id);
  }, [daysInactiveInput]);

  const { data, isLoading, error, refetch } = useInactiveClientsQuery(
    salonId,
    daysInactive,
    page,
    pageSize
  );

  const mountedRef = useRef(false);
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    refetch();
  }, [daysInactive, page, pageSize, refetch]);

  const paged = (data as PagedResult<Client>) || null;
  const totalPages = paged?.totalPages ?? 1;
  const maxPageDisplay = Math.max(1, totalPages);

  useEffect(() => {
    if (page > totalPages - 1) {
      const newPage = Math.max(0, totalPages - 1);
      setPage(newPage);
      setPageInput(String(newPage + 1));
    }
  }, [totalPages, page]);

  useEffect(() => {
    setPage(0);
    setPageInput("1");
  }, [pageSize]);

  const handlePageApply = () => {
    const parsed = Number(pageInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {

      setPageInput(String(page + 1));
      return;
    }
    const clamped = Math.min(Math.max(1, Math.floor(parsed)), maxPageDisplay);
    setPage(clamped - 1);
    setPageInput(String(clamped));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-3">
        <label className="text-sm text-gray-700">{t("days_inactive")}</label>
        <input
          type="text"
          inputMode="numeric"
          className="w-28 px-2 py-1 border rounded"
          value={daysInactiveInput}
          onChange={(e) => setDaysInactiveInput(e.target.value)}
          placeholder="30"
        />

        <div className="ml-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const prev = Math.max(0, page - 1);
              setPage(prev);
              setPageInput(String(prev + 1));
            }}
            className="px-2 py-1 bg-gray-100 rounded"
            aria-label={t("previous_page")}
          >
            ‹
          </button>

          <input
            type="text"
            inputMode="numeric"
            className="w-16 text-center px-2 py-1 border rounded"
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            onBlur={handlePageApply}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handlePageApply();
              }
            }}
          />

          <button
            type="button"
            onClick={() => {
              const next = Math.min(totalPages - 1, page + 1);
              setPage(next);
              setPageInput(String(next + 1));
            }}
            className="px-2 py-1 bg-gray-100 rounded"
            aria-label={t("next_page")}
          >
            ›
          </button>

          <div className="text-sm text-gray-600 ml-2">/ {maxPageDisplay}</div>
        </div>

        <div className="ml-6 flex items-center gap-2">
          <label className="text-sm text-gray-700">{t("page_size")}</label>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="px-2 py-1 border rounded"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      <ClientsView
        clients={data ?? null}
        isLoading={isLoading}
        error={error ?? null}
        onSelect={onSelect}
      />
    </div>
  );
};

export default InactiveClientsTab;
