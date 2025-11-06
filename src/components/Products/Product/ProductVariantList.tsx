import React from "react";
import GenericItemList, { ColumnConfig } from "../../ui/lists/GenericItemList";
import { useLanguage } from "../../../hooks/useTranslation";

interface ProductVariant {
  id: string;
  displayName: string;
  attributes: Record<string, any>;
  price: number;
  stock: number;
}

interface ProductVariantListProps {
  variants: ProductVariant[];
  loading: boolean;
  isEditing: boolean;
  selectedVariants: string[];
  onSelectionChange: (selectedIds: string[]) => void;
  onAddVariant: () => void;
  onDeleteSelected: () => void;
}

const ProductVariantList: React.FC<ProductVariantListProps> = ({
  variants,
  loading,
  isEditing,
  selectedVariants,
  onSelectionChange,
  onAddVariant,
  onDeleteSelected,
}) => {
  const { t } = useLanguage();

  // Define columns for the product variants
  const columns: ColumnConfig<ProductVariant>[] = [
    {
      key: 'id',
      label: 'ID',
      width: 'w-[120px]',
      maxWidth: 'max-w-[120px]',
      truncate: true,
    },
    {
      key: 'displayName',
      label: t("name"),
      width: 'w-[180px]',
      maxWidth: 'max-w-[180px]',
      truncate: true,
    },
    {
      key: 'attributes',
      label: t("attributes"),
      width: 'w-[240px]',
      maxWidth: 'max-w-[240px]',
      truncate: true,
      render: (attributes: Record<string, any>) => (
        <span className="text-sm text-gray-600">
          {JSON.stringify(attributes)}
        </span>
      ),
    },
    {
      key: 'price',
      label: t("price"),
      render: (price: number) => (
        <span className="font-medium">€{price.toFixed(2)}</span>
      ),
    },
    {
      key: 'stock',
      label: t("stock"),
      render: (stock: number) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          stock > 0 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {stock}
        </span>
      ),
    },
  ];

  return (
    <GenericItemList
      items={variants}
      columns={columns}
      loading={loading}
      loadingMessage={t("loading_variants")}
      noItemsMessage="No variants found"
      isEditing={isEditing}
      selectedItems={selectedVariants}
      onSelectionChange={onSelectionChange}
      onAddItem={onAddVariant}
      onDeleteSelected={onDeleteSelected}
      addButtonText={t("add_variant")}
      deleteButtonText={t("delete")}
      getItemId={(variant) => variant.id}
      title={t("variants")}
    />
  );
};

export default ProductVariantList;
