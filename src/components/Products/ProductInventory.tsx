import React, { useState } from "react";
import { Product } from "../../types/product";
import { ProductVariant } from "../../types/product";
import ProductVariantsList from "./ProductVariant/ProductVariantsList";
import ProductList from "./Product/ProductList";
import DeleteButton from "../ui/buttons/DeleteButton";
import AddButton from "../ui/buttons/AddButton";
import Loading from "../ui/elements/Loading";
import { useLanguage } from "../../hooks/useTranslation";

interface ProductInventoryProps {
  products: Product[];
  loading: boolean;
  variants?: ProductVariant[];
  variantsLoading?: boolean;
  onAdd?: () => void;
  onAddVariant?: () => void;
  onDeleteSelected?: (itemIds: string[], type: 'products' | 'variants') => void;
  onVariantClick?: (variant: ProductVariant) => void;
  onProductClick: (product: Product) => void;
}

const ProductInventory: React.FC<ProductInventoryProps> = ({ 
  products, 
  loading, 
  variants = [], 
  variantsLoading = false, 
  onAdd,
  onAddVariant,
  onDeleteSelected,
  onVariantClick,
  onProductClick
}) => {
  const { t } = useLanguage();
  const [showVariants, setShowVariants] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [selectedVariants, setSelectedVariants] = useState<string[]>([]);
  const allProductsSelected = products.length > 0 && selectedProducts.length === products.length;
  const allVariantsSelected = variants.length > 0 && selectedVariants.length === variants.length;

  function toggleSelectAll() {
    if (showVariants) {
      if (allVariantsSelected) {
        setSelectedVariants([]);
      } else {
        setSelectedVariants(variants.map(v => v.id));
      }
    } else {
      if (allProductsSelected) {
        setSelectedProducts([]);
      } else {
        setSelectedProducts(products.map(p => p.id));
      }
    }
  }

  function toggleSelectProduct(id: string) {
    setSelectedProducts(sel =>
      sel.includes(id) ? sel.filter(pid => pid !== id) : [...sel, id]
    );
  }

  function toggleSelectVariant(id: string) {
    setSelectedVariants(sel =>
      sel.includes(id) ? sel.filter(vid => vid !== id) : [...sel, id]
    );
  }

  async function handleDeleteSelectedProducts() {
    if (showVariants && selectedVariants.length > 0 && onDeleteSelected) {
      onDeleteSelected(selectedVariants, 'variants');
      setSelectedVariants([]);
    } else if (!showVariants && selectedProducts.length > 0 && onDeleteSelected) {
      onDeleteSelected(selectedProducts, 'products');
      setSelectedProducts([]);
    }
  }

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h4 className="text-lg font-semibold text-gray-900">{t("product_inventory")}</h4>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-gray-100 rounded-full border border-gray-200 overflow-hidden">
            <button
              className={`px-4 py-1 text-sm font-medium focus:outline-none transition-colors ${!showVariants ? "bg-cal-orange text-white" : "text-gray-700"}`}
              style={{ borderRadius: !showVariants ? "9999px 0 0 9999px" : "9999px" }}
              onClick={() => setShowVariants(false)}
            >
              {t("base")}
            </button>
            <button
              className={`px-4 py-1 text-sm font-medium focus:outline-none transition-colors ${showVariants ? "bg-cal-orange text-white" : "text-gray-700"}`}
              style={{ borderRadius: showVariants ? "0 9999px 9999px 0" : "9999px" }}
              onClick={() => setShowVariants(true)}
            >
              {t("variants")}
            </button>
          </div>
          {(showVariants ? selectedVariants.length : selectedProducts.length) > 0 ? (
            <DeleteButton
              onClick={handleDeleteSelectedProducts}
              count={showVariants ? selectedVariants.length : selectedProducts.length}
            />
          ) : showVariants ? (
            onAddVariant ? (
              <AddButton onClick={onAddVariant} text={t("variant")} />
            ) : null
          ) : onAdd ? (
            <AddButton onClick={onAdd} text={t("product")} />
          ) : null}
        </div>
      </div>
      {loading ? (
        <Loading />
      ) : showVariants ? (
        variantsLoading ? (
          <Loading />
        ) : (
          <div className="overflow-x-auto">
            <ProductVariantsList
              variants={variants}
              loading={variantsLoading}
              sortedByStock={false}
              selectedVariants={selectedVariants}
              onToggleSelect={toggleSelectVariant}
              onToggleSelectAll={toggleSelectAll}
              onRowClick={onVariantClick}
            />
          </div>
        )
      ) : (
        <div className="overflow-x-auto">
          <ProductList
            products={products}
            loading={loading}
            onRowClick={onProductClick}
            selectedProducts={selectedProducts}
            onToggleSelect={toggleSelectProduct}
            onToggleSelectAll={toggleSelectAll}
          />
        </div>
      )}
    </div>
  );
};

export default ProductInventory;