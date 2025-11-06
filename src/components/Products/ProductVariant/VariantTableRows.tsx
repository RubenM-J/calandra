import React from "react";
import { ProductVariant } from "../../../types/product";

interface VariantTableRowsProps {
  variants: ProductVariant[];
  selectedVariants: string[];
  onSelect: (id: string) => void;
  onRowClick?: (variant: ProductVariant) => void;
  renderStatus?: (variant: ProductVariant) => React.ReactNode;
}

const VariantTableRows: React.FC<VariantTableRowsProps> = ({ variants, selectedVariants, onSelect, onRowClick, renderStatus }) => (
  <>
    {variants.map(variant => (
      <tr 
        key={variant.id} 
        className="border-b border-gray-50 hover:bg-cal-pagebg cursor-pointer"
        onClick={(e) => {
          if ((e.target as HTMLElement).tagName !== 'INPUT') {
            onRowClick?.(variant);
          }
        }}
      >
        <td className="py-2 px-3">
          <input
            type="checkbox"
            checked={selectedVariants.includes(variant.id)}
            onChange={() => onSelect(variant.id)}
            aria-label={`Select variant ${variant.displayName || variant.id}`}
            className="accent-cal-orange"
          />
        </td>
        <td className="py-2 px-3 max-w-[180px] truncate" title={variant.displayName}>{variant.displayName}</td>
        <td className="py-2 px-3 max-w-[240px] truncate" title={JSON.stringify(variant.attributes)}>{JSON.stringify(variant.attributes)}</td>
        <td className="py-2 px-3">{variant.price}</td>
        <td className="py-2 px-3">{variant.stock}</td>
        {renderStatus && <td className="py-2 px-3">{renderStatus(variant)}</td>}
      </tr>
    ))}
  </>
);

export default VariantTableRows;