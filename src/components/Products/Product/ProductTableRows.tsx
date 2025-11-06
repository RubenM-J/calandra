import React from "react";
import { Product } from "../../../types/product";

interface ProductTableRowsProps {
  products: Product[];
  selectedProducts: string[];
  onSelect: (id: string) => void;
  onRowClick: (product: Product) => void;
}

const ProductTableRows: React.FC<ProductTableRowsProps> = ({ products, selectedProducts, onSelect, onRowClick }) => (
  <>
    {products.map((product) => (
      <tr
        key={product.id}
        className="border-b border-gray-50 hover:bg-cal-pagebg cursor-pointer"
        onClick={() => onRowClick(product)}
      >
        <td className="py-2 px-3">
          <input
            type="checkbox"
            checked={selectedProducts.includes(product.id)}
            onClick={e => e.stopPropagation()}
            onChange={() => onSelect(product.id)}
            aria-label={`Select product ${product.name}`}
            className="accent-cal-orange"
          />
        </td>
        <td className="py-2 px-3 max-w-[180px] truncate" title={product.name}>{product.name}</td>
        <td className="py-2 px-3 text-gray-500 max-w-[240px] truncate" title={product.description}>{product.description}</td>
        <td className="py-2 px-3">{product.variantCount}</td>
      </tr>
    ))}
  </>
);

export default ProductTableRows;