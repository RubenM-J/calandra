import React, { useState, useEffect } from "react";
import { ProductVariant } from "../../../types/product";
import { useProductVariantQuery } from "../../../hooks/queries/useProductVariantQuery";
import {
  TagIcon,
  CurrencyDollarIcon,
  ArchiveBoxIcon,
} from "@heroicons/react/24/outline";
import Loading from "../../ui/elements/Loading";
import CreateForm from "../../ui/forms/CreateForm";
import FormTextarea from "../../ui/elements/FormTextarea";
import CancelButton from "../../ui/buttons/CancelButton";
import SubmitButton from "../../ui/buttons/SubmitButton";
import Error from "../../ui/elements/Error";
import { useLanguage } from "../../../hooks/useTranslation";

interface ProductVariantDetailModalProps {
  variantId: string | null;
  onClose: () => void;
  onVariantSave: (variantId: string, variantData: Partial<ProductVariant>, attributesText: string) => void;
}

const ProductVariantDetailModal: React.FC<ProductVariantDetailModalProps> = ({ 
  variantId,
  onClose,
  onVariantSave
}) => {
  const { data: variant, isLoading: loading, error } = useProductVariantQuery(variantId);
  const [isEditing, setIsEditing] = useState(false);
  const [editedVariant, setEditedVariant] = useState<ProductVariant | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [attributesText, setAttributesText] = useState("");
  const { t } = useLanguage();

  useEffect(() => {
    if (variant) {
      setEditedVariant(variant);
      setAttributesText(parseAttributes(variant.attributes));
    }
  }, [variant]);

  const parseAttributes = (attributes: any): string => {
    if (!attributes) return '';
    if (typeof attributes === 'string') return attributes;
    try {
      return JSON.stringify(attributes, null, 2);
    } catch {
      return String(attributes);
    }
  };

  if (!variantId) return null;

  if (loading) { return ( <Loading /> ); }

  if (error || !variant) { return ( <Error /> ); }

  const handleEditToggle = () => {
    if (isEditing) {
      setEditedVariant(variant);
      setAttributesText(parseAttributes(variant.attributes));
    } else {
      setEditedVariant(variant);
      setAttributesText(parseAttributes(variant.attributes));
    }
    setIsEditing(!isEditing);
  };

  const handleSaveVariant = () => {
    if (!editedVariant || !variant) return;

    setIsSaving(true);

    let parsedAttributes = null;
    if (attributesText.trim()) {
      try {
        parsedAttributes = JSON.parse(attributesText);
      } catch {
        parsedAttributes = { description: attributesText };
      }
    }

    const variantRequest: Partial<ProductVariant> = {
      attributes: parsedAttributes,
      price: editedVariant.price,
      stock: editedVariant.stock,
      lowStockThreshold: editedVariant.lowStockThreshold,
      purchasableByClients: editedVariant.purchasableByClients,
    };
      onVariantSave(variant.id, variantRequest, attributesText);
      setIsSaving(false);
  };

  const renderAttributesList = (attributes: any) => {
    if (!attributes) return <span className="text-gray-400">{t("no_attributes")}</span>;

    if (typeof attributes === 'string') {
      return <span className="text-gray-600">{attributes}</span>;
    }

    if (typeof attributes === 'object') {
      return (
        <div className="space-y-1">
          {Object.entries(attributes).map(([key, value]) => (
            <div key={key} className="text-sm">
              <span className="font-medium text-gray-700">{key}:</span>{" "}
              <span className="text-gray-600">{String(value)}</span>
            </div>
          ))}
        </div>
      );
    }

    return <span className="text-gray-600">{String(attributes)}</span>;
  };

  const getStockStatusColor = (stock: number, threshold: number) => {
    if (stock <= 0) return "text-red-600 bg-red-50";
    if (stock <= threshold) return "text-yellow-600 bg-yellow-50";
    return "text-green-600 bg-green-50";
  };

  const getStockStatusText = (stock: number, threshold: number) => {
    if (stock <= 0) return t("out_of_stock_status");
    if (stock <= threshold) return t("low_stock_status");
    return t("in_stock_status");
  };

  return (
    <CreateForm
      open={!!variantId}
      onClose={onClose}
      title={variant.displayName || `Variant ${variant.id.slice(-8)}`}
      subtitle={isEditing ? t("editing_variant") : t("variant_details")}
      icon={<TagIcon className="h-5 w-5" />}
      maxWidth="max-w-4xl"
      onEdit={handleEditToggle}
      editTitle={isEditing ? t("cancel_editing") : t("edit_variant")}
    >
      <div className="space-y-6">
        <div className="bg-gray-50 rounded-xl p-6">
          <div className="flex items-center space-x-2 mb-4">
            <TagIcon className="h-5 w-5 text-gray-600" />
            <h3 className="font-semibold text-gray-900">{t("attributes")}</h3>
          </div>
          {isEditing ? (
            <FormTextarea
              label=""
              icon={<TagIcon className="h-4 w-4" />}
              value={attributesText}
              onChange={(value) => setAttributesText(value)}
              rows={4}
              placeholder={t("attributes_placeholder")}
              textareaClassName="font-mono text-sm"
            />
          ) : (
            renderAttributesList(variant?.attributes)
          )}
          {isEditing && (
            <p className="text-xs text-gray-500 mt-2">
              {t("enter_json_or_description")}
            </p>
          )}
        </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-blue-50 rounded-xl p-6">
                  <div className="flex items-center space-x-2 mb-2">
                    <CurrencyDollarIcon className="h-5 w-5 text-blue-600" />
                    <h3 className="font-semibold text-gray-900">{t("price")}</h3>
                  </div>
                  {isEditing ? (
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={editedVariant?.price || 0}
                      onChange={(e) => setEditedVariant(prev => prev ? {...prev, price: parseFloat(e.target.value) || 0} : null)}
                      className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cal-orange"
                    />
                  ) : (
                    <p className="text-2xl font-bold text-blue-600">${variant?.price.toFixed(2)}</p>
                  )}
                </div>

                <div className="bg-green-50 rounded-xl p-6">
                  <div className="flex items-center space-x-2 mb-2">
                    <ArchiveBoxIcon className="h-5 w-5 text-green-600" />
                    <h3 className="font-semibold text-gray-900">{t("stock")}</h3>
                  </div>
                  {isEditing ? (
                    <input
                      type="number"
                      min="0"
                      value={editedVariant?.stock || 0}
                      onChange={(e) => setEditedVariant(prev => prev ? {...prev, stock: parseInt(e.target.value) || 0} : null)}
                      className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cal-orange"
                    />
                  ) : (
                    <div>
                      <p className="text-2xl font-bold text-green-600">{variant?.stock}</p>
                      <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStockStatusColor(variant?.stock || 0, variant?.lowStockThreshold || 0)}`}>
                        {getStockStatusText(variant?.stock || 0, variant?.lowStockThreshold || 0)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="bg-yellow-50 rounded-xl p-6">
                  <div className="flex items-center space-x-2 mb-2">
                    <ArchiveBoxIcon className="h-5 w-5 text-yellow-600" />
                    <h3 className="font-semibold text-gray-900 text-sm">{t("low_stock_alert")}</h3>
                  </div>
                  {isEditing ? (
                    <input
                      type="number"
                      min="0"
                      value={editedVariant?.lowStockThreshold || 0}
                      onChange={(e) => setEditedVariant(prev => prev ? {...prev, lowStockThreshold: parseInt(e.target.value) || 0} : null)}
                      className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cal-orange"
                    />
                  ) : (
                    <p className="text-2xl font-bold text-yellow-600">{variant?.lowStockThreshold}</p>
                  )}
                </div>

                <div className="bg-indigo-50 rounded-xl p-6">
                  <div className="flex items-center space-x-2 mb-2">
                    <TagIcon className="h-5 w-5 text-indigo-600" />
                    <h3 className="font-semibold text-gray-900 text-sm">{t("client_purchase")}</h3>
                  </div>
                  {isEditing ? (
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={editedVariant?.purchasableByClients || false}
                        onChange={(e) => setEditedVariant(prev => prev ? {...prev, purchasableByClients: e.target.checked} : null)}
                        className="w-4 h-4 text-cal-orange border-gray-300 rounded focus:ring-cal-orange"
                      />
                      <span className="text-sm">{t("purchasable")}</span>
                    </label>
                  ) : (
                    <div>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                        variant?.purchasableByClients 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {variant?.purchasableByClients ? t("purchasable") : t("not_purchasable")}
                      </span>
                    </div>
                  )}
                </div>
              </div>

        {isEditing && (
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <CancelButton onClick={handleEditToggle} disabled={isSaving} />
            <SubmitButton
              onClick={handleSaveVariant}
              disabled={isSaving}
              icon={isSaving ? (
                <Loading />
              ) : <TagIcon className="h-4 w-4" />}
              text={isSaving ? t("saving") : t("save_changes")}
            />
          </div>
        )}
      </div>
    </CreateForm>
  );
};

export default ProductVariantDetailModal;