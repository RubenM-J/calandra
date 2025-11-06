import React from "react";
import { useLanguage } from "../../../hooks/useTranslation";
import { SelectedProductVariant } from "../../../types/product";

interface ChangeSelectedProductsProps {
  selectedProducts: SelectedProductVariant[];
  onChangeClick: () => void;
  className?: string;
}

const ChangeSelectedProducts: React.FC<ChangeSelectedProductsProps> = ({
  selectedProducts,
  onChangeClick,
  className = ""
}) => {
  const { t } = useLanguage();

  return (
    <div className={`p-4 border border-gray-200 rounded-xl bg-gray-50 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          {selectedProducts.length === 1 ? (
            <div>
              <div className="font-medium text-gray-900">
                {selectedProducts[0].displayName}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                {t("quantity")}: {selectedProducts[0].quantity}
              </div>
            </div>
          ) : (
            <div>
              <div className="font-medium text-gray-900">
                {selectedProducts.length} {selectedProducts.length === 1 ? t("product") : t("products")}
              </div>
              <div className="space-y-1 mt-1">
                {selectedProducts.slice(0, 2).map((product, index) => (
                  <div key={product.id || index} className="text-sm text-gray-600">
                    {product.displayName} ({t("quantity")}: {product.quantity})
                  </div>
                ))}
                {selectedProducts.length > 2 && (
                  <div className="text-sm text-gray-500">
                    +{selectedProducts.length - 2} more
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        <button
          type="button"
          className="text-cal-orange hover:text-cal-orange-700 font-medium text-sm ml-4"
          onClick={onChangeClick}
        >
          {t("change")}
        </button>
      </div>
    </div>
  );
};

export default ChangeSelectedProducts;
