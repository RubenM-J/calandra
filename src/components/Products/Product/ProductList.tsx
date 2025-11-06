import React, { useState } from "react";
import { Product } from "../../../types/product";
import ProductTableRows from "./ProductTableRows";
import Loading from "../../ui/elements/Loading";

interface ProductListProps {
  products: Product[];
  loading: boolean;
  onRowClick: (product: Product) => void;
  selectedProducts?: string[];
  onToggleSelect?: (id: string) => void;
  onToggleSelectAll?: () => void;
}

const ProductList: React.FC<ProductListProps> = ({ 
  products, 
  loading, 
  onRowClick, 
  selectedProducts: externalSelectedProducts,
  onToggleSelect: externalToggleSelect,
  onToggleSelectAll: externalToggleSelectAll
}) => {
  const [internalSelectedProducts, setInternalSelectedProducts] = useState<string[]>([]);

  const selectedProducts = externalSelectedProducts ?? internalSelectedProducts;
  const toggleSelectProduct = externalToggleSelect ?? ((id: string) => {
    setInternalSelectedProducts(sel =>
      sel.includes(id) ? sel.filter(pid => pid !== id) : [...sel, id]
    );
  });
  const toggleSelectAll = externalToggleSelectAll ?? (() => {
    const allSelected = products.length > 0 && selectedProducts.length === products.length;
    if (allSelected) {
      setInternalSelectedProducts([]);
    } else {
      setInternalSelectedProducts(products.map(p => p.id));
    }
  });

  const allSelected = products.length > 0 && selectedProducts.length === products.length;

  if (loading) return <Loading />;
  if (!products.length) return <div className="text-gray-400">No products</div>;

  return (
    <table className="min-w-full text-left text-sm">
      <thead>
        <tr className="border-b border-gray-100">
          <th className="py-2 px-3">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleSelectAll}
              aria-label="Select all products"
              className="accent-cal-orange"
            />
          </th>
          <th className="py-2 px-3 font-semibold text-gray-700">Name</th>
          <th className="py-2 px-3 font-semibold text-gray-700">Description</th>
          <th className="py-2 px-3 font-semibold text-gray-700">Variants</th>
        </tr>
      </thead>
      <tbody>
        <ProductTableRows
          products={products}
          selectedProducts={selectedProducts}
          onSelect={toggleSelectProduct}
          onRowClick={onRowClick}
        />
      </tbody>
    </table>
  );
};

export default ProductList;