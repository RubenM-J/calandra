import React from "react";
import { ProductVariant } from "../../../types/product";
import VariantTableRows from "./VariantTableRows";
import Loading from "../../ui/elements/Loading";

const ProductVariantsList: React.FC<{ 
  variants: ProductVariant[]; 
  loading: boolean; 
  sortedByStock?: boolean;
  selectedVariants?: string[];
  onToggleSelect?: (id: string) => void;
  onToggleSelectAll?: () => void;
  onRowClick?: (variant: ProductVariant) => void;
}> = ({
  variants,
  loading,
  sortedByStock = false,
  selectedVariants = [],
  onToggleSelect,
  onToggleSelectAll,
  onRowClick,
}) => {
  if (loading) return <Loading />;
  if (!variants.length) return <div className="text-gray-400">No variants</div>;

  const sortedVariants = sortedByStock
    ? [...variants].sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0))
    : variants;

  const allSelected = sortedVariants.length > 0 && selectedVariants.length === sortedVariants.length;

  function toggleSelectAll() {
    if (onToggleSelectAll) {
      onToggleSelectAll();
    }
  }

  function toggleSelectVariant(id: string) {
    if (onToggleSelect) {
      onToggleSelect(id);
    }
  }

  const renderStatus = (variant: ProductVariant) => {
    const threshold = typeof variant.lowStockThreshold === "number" ? variant.lowStockThreshold : 0;
    const needsOrder = sortedByStock && variant.stock < threshold;
    return sortedByStock ? (
      needsOrder ? (
        <span className="text-red-500 font-semibold">Order needed</span>
      ) : (
        <span className="text-green-600 font-semibold">OK</span>
      )
    ) : (
      ""
    );
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="py-2 px-3">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                aria-label="Select all variants"
                className="accent-cal-orange"
              />
            </th>
            <th className="py-2 px-3 font-semibold text-gray-700">Product</th>
            <th className="py-2 px-3 font-semibold text-gray-700">Attributes</th>
            <th className="py-2 px-3 font-semibold text-gray-700">Price</th>
            <th className="py-2 px-3 font-semibold text-gray-700">Stock</th>
            <th className="py-2 px-3 font-semibold text-gray-700">Status</th>
          </tr>
        </thead>
        <tbody>
          <VariantTableRows
            variants={sortedVariants}
            selectedVariants={selectedVariants}
            onSelect={toggleSelectVariant}
            onRowClick={onRowClick}
            renderStatus={renderStatus}
          />
        </tbody>
      </table>
    </div>
  );
};

export default ProductVariantsList;