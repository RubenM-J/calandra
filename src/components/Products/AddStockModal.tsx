import React, { useState } from "react";
import CreateForm from "../ui/forms/CreateForm";
import ProductPicker from "../ui/prompt/ProductPicker";
import ButtonWrapper from "../ui/wrappers/ButtonWrapper";
import CancelButton from "../ui/buttons/CancelButton";
import SubmitButton from "../ui/buttons/SubmitButton";
import { ArchiveBoxIcon, PlusIcon, MinusIcon, TrashIcon } from "@heroicons/react/24/outline";
import { ProductVariant, SelectedProductVariant } from "../../types/product";
import { useLanguage } from "../../hooks/useTranslation";

interface StockAdjustment {
  variant: ProductVariant;
  adjustment: number;
  newStock: number;
}

interface AddStockModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (adjustments: StockAdjustment[]) => Promise<void>;
}

const AddStockModal: React.FC<AddStockModalProps> = ({
  open,
  onClose,
  onSubmit,
}) => {
  const { t } = useLanguage();
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [stockAdjustments, setStockAdjustments] = useState<StockAdjustment[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleProductsSelected = (products: SelectedProductVariant[]) => {
    const newAdjustments = products.map((product) => ({
      variant: product,
      adjustment: 0,
      newStock: product.stock,
    }));
    setStockAdjustments(newAdjustments);
    setShowProductPicker(false);
  };

  const updateAdjustment = (variantId: string, adjustment: number) => {
    setStockAdjustments((prev) =>
      prev.map((item) =>
        item.variant.id === variantId
          ? {
              ...item,
              adjustment,
              newStock: item.variant.stock + adjustment,
            }
          : item
      )
    );
  };

  const incrementAdjustment = (variantId: string, amount: number) => {
    setStockAdjustments((prev) =>
      prev.map((item) =>
        item.variant.id === variantId
          ? {
              ...item,
              adjustment: item.adjustment + amount,
              newStock: item.variant.stock + item.adjustment + amount,
            }
          : item
      )
    );
  };

  const removeProduct = (variantId: string) => {
    setStockAdjustments((prev) => prev.filter((item) => item.variant.id !== variantId));
  };

  const handleSubmit = async () => {
    const validAdjustments = stockAdjustments.filter((item) => item.adjustment !== 0);
    
    if (validAdjustments.length === 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(validAdjustments);
      setStockAdjustments([]);
      onClose();
    } catch (error) {
      console.error("Error updating stock:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setStockAdjustments([]);
    onClose();
  };

  return (
    <>
      <CreateForm
        open={open}
        onClose={handleClose}
        title="Add Stock"
        subtitle="Adjust product stock levels"
        icon={<ArchiveBoxIcon />}
        maxWidth="max-w-4xl"
      >
        <div className="space-y-6">
          {stockAdjustments.length === 0 ? (
            <div className="text-center py-12">
              <ArchiveBoxIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-6">{t("no_products_selected")}</p>
              <button
                onClick={() => setShowProductPicker(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-cal-orange text-white rounded-xl hover:bg-cal-orange-700 transition-colors"
              >
                <PlusIcon className="h-5 w-5" />
                {t("add_product")}
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  {t("select_products")} ({stockAdjustments.length})
                </h3>
                <button
                  onClick={() => setShowProductPicker(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <PlusIcon className="h-4 w-4" />
                  {t("Add")}
                </button>
              </div>

              <div className="space-y-3 max-h-[50vh] overflow-y-auto">
                {stockAdjustments.map((item) => (
                  <div
                    key={item.variant.id}
                    className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200"
                  >
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">
                        {item.variant.displayName || `Product ${item.variant.id}`}
                      </h4>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                        <span>
                          {t("stock")}: <strong>{item.variant.stock}</strong>
                        </span>
                        <span>→</span>
                        <span>
                          New: <strong className={item.newStock < 0 ? "text-red-600" : "text-green-600"}>
                            {item.newStock}
                          </strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => incrementAdjustment(item.variant.id, -10)}
                        className="w-8 h-8 rounded-lg bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
                        title="-10"
                      >
                        <MinusIcon className="h-4 w-4" />
                        <MinusIcon className="h-4 w-4 -ml-3" />
                      </button>
                      <button
                        onClick={() => incrementAdjustment(item.variant.id, -1)}
                        className="w-8 h-8 rounded-lg bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
                        title="-1"
                      >
                        <MinusIcon className="h-4 w-4" />
                      </button>
                      
                      <input
                        type="number"
                        value={item.adjustment}
                        onChange={(e) => updateAdjustment(item.variant.id, parseInt(e.target.value) || 0)}
                        className="w-20 px-3 py-2 text-center border border-gray-300 rounded-lg focus:ring-2 focus:ring-cal-orange focus:border-transparent"
                      />
                      
                      <button
                        onClick={() => incrementAdjustment(item.variant.id, 1)}
                        className="w-8 h-8 rounded-lg bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
                        title="+1"
                      >
                        <PlusIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => incrementAdjustment(item.variant.id, 10)}
                        className="w-8 h-8 rounded-lg bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
                        title="+10"
                      >
                        <PlusIcon className="h-4 w-4" />
                        <PlusIcon className="h-4 w-4 -ml-3" />
                      </button>
                    </div>

                                        <button
                      onClick={() => removeProduct(item.variant.id)}
                      className="w-8 h-8 rounded-lg bg-red-100 hover:bg-red-200 text-red-600 flex items-center justify-center transition-colors"
                      title="Remove"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                  <span>Total Adjustments:</span>
                  <span className="font-semibold">
                    {stockAdjustments.reduce((sum, item) => sum + item.adjustment, 0) > 0 ? "+" : ""}
                    {stockAdjustments.reduce((sum, item) => sum + item.adjustment, 0)}
                  </span>
                </div>
              </div>

              <ButtonWrapper>
                <CancelButton onClick={handleClose} disabled={isSubmitting} />
                <SubmitButton
                  onClick={handleSubmit}
                  disabled={isSubmitting || stockAdjustments.filter(item => item.adjustment !== 0).length === 0}
                  text={isSubmitting ? t("saving") : "Update Stock"}
                />
              </ButtonWrapper>
            </>
          )}
        </div>
      </CreateForm>

      <ProductPicker
        open={showProductPicker}
        onClose={() => setShowProductPicker(false)}
        onSelectProducts={handleProductsSelected}
        allowMultiple={true}
        initialSelectedProducts={stockAdjustments.map(item => ({ ...item.variant, quantity: 1 }))}
      />
    </>
  );
};

export default AddStockModal;
