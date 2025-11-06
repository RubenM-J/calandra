import React, { useState, useEffect } from "react";
import { Product, ProductRequest } from "../../../types/product";
import { useProductVariantsQuery } from "../../../hooks/queries/useProductVariantQuery";
import {
  TagIcon,
  DocumentTextIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";
import CreateForm from "../../ui/forms/CreateForm";
import FormTextarea from "../../ui/elements/FormTextarea";
import InputText from "../../ui/forms/inputs/InputText";
import ButtonWrapper from "../../ui/wrappers/ButtonWrapper";
import CancelButton from "../../ui/buttons/CancelButton";
import SubmitButton from "../../ui/buttons/SubmitButton";
import { useBaseProductQuery } from "../../../hooks/queries/useProductQuery";
import { useLanguage } from "../../../hooks/useTranslation";
import GenericItemList, { ColumnConfig } from "../../ui/lists/GenericItemList";
import InfoLabel from "../../ui/labels/InfoLabel";

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onProductSave?: (productId: string, productData: ProductRequest) => Promise<void>;
}

const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose, onProductSave }) => {
  const { data: variants = [], isLoading: variantsLoading } = useProductVariantsQuery(product?.id || null);
  const { data: actualProduct, isLoading: productLoading } = useBaseProductQuery(product?.id || null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProduct, setEditedProduct] = useState(product);
  const [selectedVariants, setSelectedVariants] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(product);
  const { t } = useLanguage();

  const loading = variantsLoading || productLoading;

  useEffect(() => {
    if (actualProduct) {
      setCurrentProduct(actualProduct);
    }
  }, [actualProduct]);

  if (!product) return null;

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      const productToEdit = actualProduct || currentProduct;
      setEditedProduct(productToEdit);
    }
  };

  const handleSaveProduct = async () => {
    if (!editedProduct || !product || !onProductSave) return;

    setIsSaving(true);

    const productRequest: ProductRequest = {
      name: editedProduct.name,
      description: editedProduct.description
    };

    try {
      await onProductSave(product.id, productRequest);
      setIsEditing(false);
    } catch (error) {
      console.error("Save failed:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddVariant = () => {
  };

  const handleDeleteSelectedVariants = () => {
    if (selectedVariants.length > 0) {
      setSelectedVariants([]);
    }
  };

  const variantColumns: ColumnConfig<any>[] = [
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
      render: (attributes: any) => JSON.stringify(attributes),
    },
    {
      key: 'price',
      label: t("price"),
    },
    {
      key: 'stock',
      label: t("stock"),
    },
  ];

  return (
    <CreateForm
      open={!!product}
      onClose={onClose}
      title={isEditing ? editedProduct?.name || t("editing_product") : currentProduct?.name || t("product_details")}
      subtitle={isEditing ? t("editing_product") : t("product_details")}
      icon={<TagIcon />}
      maxWidth="max-w-6xl"
      onEdit={handleEditToggle}
      editTitle={isEditing ? t("cancel_editing") : t("edit_product")}
    >
      <div className="space-y-6">
        {isEditing && (
          <InputText
            label={t("product_name")}
            icon={<TagIcon />}
            value={editedProduct?.name || ''}
            onChange={(value) => setEditedProduct(prev => prev ? {...prev, name: value} : null)}
            placeholder={t("enter_product_name_placeholder")}
          />
        )}

        <div className="space-y-2">
          {isEditing ? (
            <FormTextarea
              label={t("description")}
              icon={<DocumentTextIcon />}
              value={editedProduct?.description || ''}
              onChange={(value) => setEditedProduct(prev => prev ? {...prev, description: value} : null)}
              placeholder={t("enter_product_description_placeholder")}
              rows={3}
            />
          ) : (
            <InfoLabel text={currentProduct?.description || ''} icon={<DocumentTextIcon />} />
          )}
        </div>

        <GenericItemList
          items={variants}
          columns={variantColumns}
          loading={loading}
          loadingMessage={t("loading_variants")}
          noItemsMessage="No variants found"
          noItemsIcon={<Squares2X2Icon className="h-12 w-12 text-gray-300 mx-auto mb-4" />}
          isEditing={isEditing}
          selectedItems={selectedVariants}
          onSelectionChange={setSelectedVariants}
          onAddItem={handleAddVariant}
          onDeleteSelected={handleDeleteSelectedVariants}
          addButtonText={t("add_variant")}
          deleteButtonText={t("delete")}
          getItemId={(variant) => variant.id}
          title={t("variants")}
        />

        {isEditing && (
          <ButtonWrapper>
            <CancelButton onClick={() => setIsEditing(false)} disabled={isSaving} />
            <SubmitButton
              onClick={handleSaveProduct}
              disabled={isSaving}
              text={isSaving ? t("saving") : t("save_changes")}
            />
          </ButtonWrapper>
        )}
      </div>
    </CreateForm>
  );
};

export default ProductDetailModal;