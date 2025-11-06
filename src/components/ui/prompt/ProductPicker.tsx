import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import CreateForm from "../forms/CreateForm";
import CancelButton from "../buttons/CancelButton";
import Searchbar from "../elements/Searchbar";
import { useProfile } from "../../../hooks/queries/useProfileQuery";
import { useAllProductVariantsBySalonIdQuery } from "../../../hooks/queries/useProductVariantQuery";
import { ProductVariant } from "../../../types/product";
import { 
  XMarkIcon, 
  BeakerIcon,
  CurrencyEuroIcon,
  ArchiveBoxIcon,
  CheckIcon,
  PlusIcon,
  MinusIcon
} from "@heroicons/react/24/outline";
import Loading from "../elements/Loading";

interface SelectedProductVariant extends ProductVariant {
  quantity: number;
}

interface ProductPickerProps {
  open: boolean;
  onClose: () => void;
  onSelectProducts: (products: SelectedProductVariant[]) => void;
  allowMultiple?: boolean;
  initialSelectedProducts?: SelectedProductVariant[];
}

const ProductPicker: React.FC<ProductPickerProps> = ({
  open,
  onClose,
  onSelectProducts,
  allowMultiple = false,
  initialSelectedProducts = [],
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<SelectedProductVariant[]>(initialSelectedProducts);
  const { data: profile } = useProfile();
  const salon = profile?.ownedSalon;
  const { data: variants = [], isLoading: loading } = useAllProductVariantsBySalonIdQuery(salon?.id || null);

  useEffect(() => {
    setSelectedProducts(initialSelectedProducts);
  }, [initialSelectedProducts]);

  const filteredVariants = variants.filter((variant: any) => {
    const displayName = variant.displayName || `Product ${variant.id}`;
    const searchString = `${displayName} ${variant.id}`.toLowerCase();
    return searchString.includes(searchTerm.toLowerCase());
  });

  const isProductSelected = (variant: ProductVariant) => {
    return selectedProducts.some(p => p.id === variant.id);
  };

  const getSelectedProduct = (variant: ProductVariant) => {
    return selectedProducts.find(p => p.id === variant.id);
  };

  const handleProductToggle = (variant: ProductVariant) => {
    if (!allowMultiple) {
      const newSelection = isProductSelected(variant) 
        ? [] 
        : [{ ...variant, quantity: 1 }];
      setSelectedProducts(newSelection);
      return;
    }

    if (isProductSelected(variant)) {
      setSelectedProducts(prev => prev.filter(p => p.id !== variant.id));
    } else {
      setSelectedProducts(prev => [...prev, { ...variant, quantity: 1 }]);
    }
  };

  const updateQuantity = (variantId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      setSelectedProducts(prev => prev.filter(p => p.id !== variantId));
      return;
    }

    setSelectedProducts(prev => 
      prev.map(p => 
        p.id === variantId 
          ? { ...p, quantity: newQuantity }
          : p
      )
    );
  };

  const handleConfirm = () => {
    onSelectProducts(selectedProducts);
    onClose();
  };

  if (!open) return null;

  return (
    <CreateForm
      open={open}
      onClose={onClose}
      title="Select Products"
      subtitle="Choose products to add"
      icon={<BeakerIcon className="h-5 w-5 text-white" />}
      maxWidth="max-w-4xl"
    >
      <div className="flex flex-col h-[calc(90vh-180px)]">
        <div className="mb-6">
          <Searchbar
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search products..."
          />
        </div>
        {selectedProducts.length > 0 && (
          <div className="mb-6 p-4 bg-cal-orange/10 rounded-xl border border-cal-orange/20">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-gray-800">
                Selected Products ({selectedProducts.length})
              </h3>
              <div className="text-sm font-medium text-cal-orange">
                Total: €{selectedProducts.reduce((sum, p) => sum + (p.price * p.quantity), 0).toFixed(2)}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-cal-orange/30"
                >
                  <span className="text-sm font-medium">
                    {product.displayName || `Product ${product.id}`}
                  </span>
                  {allowMultiple && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateQuantity(product.id, product.quantity - 1)}
                        className="w-5 h-5 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                      >
                        <MinusIcon className="h-3 w-3" />
                      </button>
                      <span className="text-xs font-medium min-w-[1rem] text-center">
                        {product.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(product.id, product.quantity + 1)}
                        className="w-5 h-5 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                      >
                        <PlusIcon className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                  <button
                    onClick={() => updateQuantity(product.id, 0)}
                    className="w-4 h-4 rounded-full bg-red-200 hover:bg-red-300 flex items-center justify-center"
                  >
                    <XMarkIcon className="h-3 w-3 text-red-600" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <Loading />
          ) : filteredVariants.length > 0 ? (
            <div className="space-y-3 px-1 py-1">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  Available Products ({filteredVariants.length})
                </h3>
                <div className="text-sm text-gray-500">
                  {allowMultiple ? "Select multiple products" : "Select one product"}
                </div>
              </div>
              {filteredVariants.map((variant: any) => {
                const isSelected = isProductSelected(variant);
                const selectedProduct = getSelectedProduct(variant);

                return (
                  <motion.div
                    key={variant.id}
                    className={`border rounded-xl p-4 cursor-pointer transition-all duration-200 hover:shadow-md ${
                      isSelected 
                        ? 'border-cal-orange bg-cal-orange/5' 
                        : 'border-gray-200 hover:bg-gray-50 hover:border-cal-orange/50'
                    }`}
                    onClick={() => handleProductToggle(variant)}
                    whileHover={{ scale: 1.005 }}
                    whileTap={{ scale: 0.995 }}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                            isSelected 
                              ? 'border-cal-orange bg-cal-orange' 
                              : 'border-gray-300'
                          }`}>
                            {isSelected && <CheckIcon className="h-4 w-4 text-white" />}
                          </div>
                          <div className="font-semibold text-gray-900">
                            {variant.displayName || `Product ${variant.id}`}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm ml-9">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-gray-600">
                              <CurrencyEuroIcon className="h-4 w-4 flex-shrink-0" />
                              <span className="font-medium">€{variant.price.toFixed(2)}</span>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-gray-600">
                              <ArchiveBoxIcon className="h-4 w-4 flex-shrink-0" />
                              <span>Stock: {variant.stock}</span>
                            </div>
                            {variant.attributes && (
                              <div className="text-xs text-gray-500">
                                {JSON.stringify(variant.attributes)}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="ml-4 flex flex-col items-end gap-2">
                        {variant.purchasableByClients && (
                          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">
                            Purchasable
                          </span>
                        )}
                        {variant.stock <= variant.lowStockThreshold && (
                          <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full font-medium">
                            Low Stock
                          </span>
                        )}
                        {isSelected && selectedProduct && allowMultiple && (
                          <div className="flex items-center gap-2 mt-2 bg-white rounded-lg px-3 py-1 border">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateQuantity(variant.id, selectedProduct.quantity - 1);
                              }}
                              className="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                            >
                              <MinusIcon className="h-3 w-3" />
                            </button>
                            <span className="font-medium min-w-[1.5rem] text-center">
                              {selectedProduct.quantity}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateQuantity(variant.id, selectedProduct.quantity + 1);
                              }}
                              className="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                            >
                              <PlusIcon className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <BeakerIcon className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <div className="text-lg font-medium text-gray-600 mb-2">
                  {searchTerm ? "No products found" : "No products available"}
                </div>
                <div className="text-sm text-gray-500">
                  {searchTerm 
                    ? "Try adjusting your search terms" 
                    : "Add some products to your salon first"
                  }
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
          <CancelButton onClick={onClose} />
          <button
            onClick={handleConfirm}
            disabled={selectedProducts.length === 0}
            className="px-6 py-3 bg-cal-orange text-white rounded-xl font-medium hover:bg-cal-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {allowMultiple 
              ? `Select ${selectedProducts.length} Product${selectedProducts.length !== 1 ? 's' : ''}`
              : selectedProducts.length > 0 
                ? "Select Product" 
                : "Select"
            }
          </button>
        </div>
      </div>
    </CreateForm>
  );
};

export default ProductPicker;