import React from "react";
import { useLanguage } from "../../hooks/useTranslation";

const ProductsOrders: React.FC = () => {
  const { t } = useLanguage();
  
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h4 className="text-lg font-semibold text-gray-900 mb-4">{t("orders")}</h4>
      <div className="text-gray-500">{t("order_management_coming_soon")}</div>
    </div>
  );
};

export default ProductsOrders;
