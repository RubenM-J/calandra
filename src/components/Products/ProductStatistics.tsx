import React from "react";
import StatCard from "./StatCard";
import { Product, ProductVariant } from "../../types/product";
import ProductVariantsList from "./ProductVariant/ProductVariantsList";
import { useAllProductVariantsBySalonIdQuery } from "../../hooks/queries/useProductVariantQuery";
import Loading from "../ui/elements/Loading";
import { useLanguage } from "../../hooks/useTranslation";

const ProductStatistics: React.FC<{ 
  products: Product[]; 
  loading: boolean; 
  salonId: string;
  onVariantClick?: (variant: ProductVariant) => void;
}> = ({ products, loading, salonId, onVariantClick }) => {
  const { data: variants = [], isLoading: variantsLoading } = useAllProductVariantsBySalonIdQuery(salonId);
  const { t } = useLanguage();

  if (loading || variantsLoading) {
    return ( <Loading /> );
  }

  return (
    <>
      <div className="flex flex-col md:flex-row gap-6">
        <StatCard
          value={products.length.toString()}
          label={t("total_products")}
          colorClass="text-cal-black"
        />
        <StatCard
          value="8"
          label={t("low_on_stock")}
          colorClass="text-yellow-500"
        />
        <StatCard
          value="2"
          label={t("out_of_stock")}
          colorClass="text-red-500"
        />
      </div>
      <div className="bg-white rounded-xl shadow p-6 mt-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">{t("all_product_variants")}</h4>
        <ProductVariantsList 
          variants={variants} 
          loading={false} 
          sortedByStock={true}
          onRowClick={onVariantClick}
        />
      </div>
    </>
  );
};

export default ProductStatistics;