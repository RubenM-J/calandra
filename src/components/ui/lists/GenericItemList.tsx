import React, { useState } from "react";
import { Squares2X2Icon, ChevronUpDownIcon, ChevronUpIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import AddButton from "../buttons/AddButton";
import DeleteButton from "../buttons/DeleteButton";
import Loading from "../elements/Loading";
import { useLanguage } from "../../../hooks/useTranslation";

export interface ColumnConfig<T> {
  key: keyof T;
  label: string;
  width?: string;
  render?: (value: any, item: T) => React.ReactNode;
  sortable?: boolean;
  truncate?: boolean;
  maxWidth?: string;
}

interface GenericItemListProps<T> {
  items: T[];
  columns: ColumnConfig<T>[];
  loading?: boolean;
  loadingMessage?: string;
  noItemsMessage?: string;
  noItemsIcon?: React.ReactNode;
  isEditing?: boolean;
  selectedItems?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  onAddItem?: () => void;
  onDeleteSelected?: () => void;
  onItemClick?: (item: T) => void;
  addButtonText?: string;
  deleteButtonText?: string;
  getItemId: (item: T) => string;
  title?: string;
}

function GenericItemList<T>({
  items,
  columns,
  loading = false,
  noItemsMessage,
  noItemsIcon,
  isEditing = false,
  selectedItems = [],
  onSelectionChange,
  onAddItem,
  onDeleteSelected,
  onItemClick,
  addButtonText,
  getItemId,
  title,
}: GenericItemListProps<T>) {
  const { t } = useLanguage();
  const [sortConfig, setSortConfig] = useState<{
    key: keyof T | null;
    direction: 'asc' | 'desc';
  }>({ key: null, direction: 'asc' });
  
  const hasSelection = selectedItems.length > 0;
  const itemCount = items.length;

  const handleSelectAll = () => {
    if (!onSelectionChange) return;
    
    if (selectedItems.length === sortedItems.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(sortedItems.map(getItemId));
    }
  };

  const handleSelectItem = (itemId: string) => {
    if (!onSelectionChange) return;
    
    if (selectedItems.includes(itemId)) {
      onSelectionChange(selectedItems.filter(id => id !== itemId));
    } else {
      onSelectionChange([...selectedItems, itemId]);
    }
  };

  const handleSort = (columnKey: keyof T) => {
    setSortConfig(prev => ({
      key: columnKey,
      direction: prev.key === columnKey && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const sortedItems = [...items].sort((a, b) => {
    if (!sortConfig.key) return 0;

    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];

    // Handle null/undefined values
    if (aValue == null && bValue == null) return 0;
    if (aValue == null) return 1;
    if (bValue == null) return -1;

    // Compare values
    let comparison = 0;
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      comparison = aValue.localeCompare(bValue);
    } else if (typeof aValue === 'number' && typeof bValue === 'number') {
      comparison = aValue - bValue;
    } else {
      comparison = String(aValue).localeCompare(String(bValue));
    }

    return sortConfig.direction === 'asc' ? comparison : -comparison;
  });

  const renderCellValue = (column: ColumnConfig<T>, item: T) => {
    const value = item[column.key];
    
    if (column.render) {
      return column.render(value, item);
    }
    
    if (value === null || value === undefined) {
      return "-";
    }
    
    return String(value);
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
          <Squares2X2Icon className="h-4 w-4" />
          {title && itemCount !== undefined ? `${title} (${itemCount})` : title}
        </label>
        {isEditing && (
          <div className="flex items-center space-x-2">
            {hasSelection && onDeleteSelected ? (
              <DeleteButton onClick={onDeleteSelected} count={selectedItems.length} />
            ) : (
              onAddItem && (
                <AddButton onClick={onAddItem} text={addButtonText || t("Add")} />
              )
            )}
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="p-8 text-center">
          {noItemsIcon && <div className="mb-3">{noItemsIcon}</div>}
          <p className="text-gray-500 text-sm">
            {noItemsMessage || "No items found"}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {isEditing && onSelectionChange && (
                  <th className="py-2 px-3">
                    <input
                      type="checkbox"
                      checked={selectedItems.length === sortedItems.length && sortedItems.length > 0}
                      onChange={handleSelectAll}
                      aria-label="Select all items"
                      className="accent-cal-orange"
                    />
                  </th>
                )}
                {columns.map((column) => (
                  <th
                    key={String(column.key)}
                    className={`py-2 px-3 font-semibold text-gray-700 ${
                      column.sortable ? 'cursor-pointer select-none hover:bg-gray-50' : ''
                    }`}
                    style={{ width: column.width }}
                    onClick={() => column.sortable && handleSort(column.key)}
                  >
                    <div className="flex items-center gap-1">
                      <span>{column.label}</span>
                      {column.sortable && (
                        <span className="text-gray-400">
                          {sortConfig.key === column.key ? (
                            sortConfig.direction === 'asc' ? (
                              <ChevronUpIcon className="h-4 w-4" />
                            ) : (
                              <ChevronDownIcon className="h-4 w-4" />
                            )
                          ) : (
                            <ChevronUpDownIcon className="h-4 w-4" />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedItems.map((item) => {
                const itemId = getItemId(item);
                const isSelected = selectedItems.includes(itemId);
                
                return (
                  <tr
                    key={itemId}
                    className={`border-b border-gray-50 hover:bg-cal-pagebg ${onItemClick ? "cursor-pointer" : ""}`}
                    onClick={() => onItemClick?.(item)}
                  >
                    {isEditing && onSelectionChange && (
                      <td className="py-2 px-3" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectItem(itemId)}
                          aria-label={`Select item ${itemId}`}
                          className="accent-cal-orange"
                        />
                      </td>
                    )}
                    {columns.map((column) => (
                      <td
                        key={String(column.key)}
                        className={`py-2 px-3 ${
                          column.truncate ? "truncate" : ""
                        }`}
                        style={{ maxWidth: column.maxWidth }}
                      >
                        {renderCellValue(column, item)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default GenericItemList;
