import { useState } from "react";
import { useLanguage } from "../../hooks/useTranslation";
import { OwnedSalonData } from "../../types/salon";
import { ProductsMenu } from "./ProductsMenu";
import {
  PresentationChartLineIcon,
  RectangleStackIcon,
  ListBulletIcon,
} from "@heroicons/react/24/outline";
import {
  PresentationChartLineIcon as PresentationChartLineIconSolid,
  RectangleStackIcon as RectangleStackIconSolid,
  ListBulletIcon as ListBulletIconSolid,
} from "@heroicons/react/24/solid";
import ProductStatistics from "./ProductStatistics";
import ProductInventory from "./ProductInventory";
import ProductsOrders from "./ProductsOrders";
import { useBaseProductsQuery, useCreateProductMutation, useUpdateProductMutation, useDeleteProductMutation } from "../../hooks/queries/useProductQuery";
import { useAllProductVariantsBySalonIdQuery, useCreateProductVariantMutation, useUpdateProductVariantMutation, useDeleteProductVariantMutation } from "../../hooks/queries/useProductVariantQuery";
import ProductCreateModal from "./Product/ProductCreateModal";
import ProductVariantCreateModal from "./ProductVariant/ProductVariantCreateModal";
import ProductVariantDetailModal from "./ProductVariant/ProductVariantDetailModal";
import ProductDetailModal from "./Product/ProductDetailModal";
import AddStockModal from "./AddStockModal";
import ConfirmDelete from "../ui/prompt/ConfirmDeleteModal";
import { ProductRequest, ProductVariant, Product } from "../../types/product";
import AddButton from "../ui/buttons/AddButton";

type ParentProps = {
  salon: OwnedSalonData;
  showToast: (message: string) => void;
};

const menuItems = [
  {
    label: "statistics",
    outlineIcon: (cls: string) => <PresentationChartLineIcon className={cls + " text-gray-400"} />,
    solidIcon: (cls: string) => <PresentationChartLineIconSolid className={cls + " text-white"} />,
  },
  {
    label: "inventory",
    outlineIcon: (cls: string) => <RectangleStackIcon className={cls + " text-gray-400"} />,
    solidIcon: (cls: string) => <RectangleStackIconSolid className={cls + " text-white"} />,
  },
  {
    label: "orders",
    outlineIcon: (cls: string) => <ListBulletIcon className={cls + " text-gray-400"} />,
    solidIcon: (cls: string) => <ListBulletIconSolid className={cls + " text-white"} />,
  },
];

const Parent = ({ salon, showToast }: ParentProps) => {
  const { t } = useLanguage();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const { data: products = [], isLoading: loading, refetch } = useBaseProductsQuery(salon.id);
  const { data: variants = [], isLoading: variantsLoading, refetch: refetchVariants } = useAllProductVariantsBySalonIdQuery(salon.id);
  
  const createProductMutation = useCreateProductMutation();
  const updateProductMutation = useUpdateProductMutation();
  const deleteProductMutation = useDeleteProductMutation();
  const createVariantMutation = useCreateProductVariantMutation();
  const updateVariantMutation = useUpdateProductVariantMutation();
  const deleteVariantMutation = useDeleteProductVariantMutation();
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCreateVariantModal, setShowCreateVariantModal] = useState(false);
  const [showAddStockModal, setShowAddStockModal] = useState(false);
  const [activeVariant, setActiveVariant] = useState<ProductVariant | null>(null);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [deleteType, setDeleteType] = useState<'products' | 'variants'>('products');

  function onAdd() {
    setShowCreateModal(true);
  }

  function onAddVariant() {
    setShowCreateVariantModal(true);
  }

  async function handleCreateVariant(data: {
    productId: string;
    attributes: any | null;
    price: number;
    stock: number;
    lowStockThreshold: number;
    purchasableByClients: boolean;
  }) {
    try {
      await createVariantMutation.mutateAsync({
        productId: data.productId,
        variantData: {
          attributes: data.attributes,
          price: data.price,
          stock: data.stock,
          lowStockThreshold: data.lowStockThreshold,
          purchasableByClients: data.purchasableByClients,
        }
      });

      setShowCreateVariantModal(false);
      refetch();
      refetchVariants();
      showToast(t("product_variant_created_success"));
    } catch (error) {
      showToast(t("product_variant_created_error"));
    }
  }

  async function handleDeleteSelectedItems(itemIds: string[], type: 'products' | 'variants') {
    if (itemIds.length === 0) return;
    setSelectedItems(itemIds);
    setDeleteType(type);
    setShowDeleteConfirm(true);
  }

  async function confirmDeleteItems() {
    if (selectedItems.length === 0) return;
    const deletedCount = selectedItems.length;
    setIsDeleting(true);
    try {
      if (deleteType === 'products') {
        await Promise.all(selectedItems.map(productId => deleteProductMutation.mutateAsync(productId)));
      } else {
        await Promise.all(selectedItems.map(variantId => deleteVariantMutation.mutateAsync(variantId)));
      }
      setSelectedItems([]);
      setShowDeleteConfirm(false);

      if (deleteType === 'products') {
        refetch();
      } else {
        refetchVariants();
      }

      const itemText = deleteType === 'products' 
        ? (deletedCount === 1 ? 'product' : 'products')
        : (deletedCount === 1 ? 'variant' : 'variants');
      showToast(`Successfully deleted ${deletedCount} ${itemText}`);
    } catch (error) {
      console.error(`Failed to delete ${deleteType}:`, error);
      showToast(`Failed to delete ${deleteType}. Please try again.`);
      setShowDeleteConfirm(false);
    } finally {
      setIsDeleting(false);
    }
  }

  function handleCreateProduct(data: { name: string; description: string }) {
    const productRequest: ProductRequest = {
      name: data.name,
      description: data.description,
    };
    createProductMutation.mutate({
      salonId: salon.id,
      productData: productRequest
    }, {
      onSuccess: () => {
        showToast(t("product_created_success"));
        setShowCreateModal(false);
      },
      onError: () => {
        showToast(t("product_created_error"));
        setShowCreateModal(false);
      }
    });
  }

  async function handleSaveVariant(variantId: string, variantData: Partial<ProductVariant>): Promise<void> {
    try {
      await updateVariantMutation.mutateAsync({
        variantId,
        variantData: variantData as any
      });
      showToast(t("product_variant_saved_success"));

    } catch (error) {
      showToast(t("product_variant_saved_error"));
      throw error;
    }
  }

  async function handleSaveProduct(productId: string, productData: ProductRequest): Promise<void> {
    try {
      await updateProductMutation.mutateAsync({
        productId,
        productData
      });
      showToast("Product saved successfully!");

    } catch (error) {
      showToast("Failed to save product.");
      throw error;
    }
  }

  async function handleAddStock(adjustments: Array<{
    variant: ProductVariant;
    adjustment: number;
    newStock: number;
  }>) {
    try {
      await Promise.all(
        adjustments.map(adj =>
          updateVariantMutation.mutateAsync({
            variantId: adj.variant.id,
            variantData: { 
              stock: adj.newStock,
              attributes: adj.variant.attributes,
              price: adj.variant.price,
              lowStockThreshold: adj.variant.lowStockThreshold,
              purchasableByClients: adj.variant.purchasableByClients
            } as any
          })
        )
      );
      
      refetchVariants();
      showToast(`Successfully updated stock for ${adjustments.length} ${adjustments.length === 1 ? 'product' : 'products'}`);
    } catch (error) {
      console.error("Failed to update stock:", error);
      showToast("Failed to update stock. Please try again.");
      throw error;
    }
  }

  return (
    <section className="grid grid-cols-1 h-full overflow-hidden gap-4">
      <ProductCreateModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateProduct}
      />
      <ProductVariantCreateModal
        open={showCreateVariantModal}
        onClose={() => setShowCreateVariantModal(false)}
        onSubmit={handleCreateVariant}
        products={products}
      />
      <AddStockModal
        open={showAddStockModal}
        onClose={() => setShowAddStockModal(false)}
        onSubmit={handleAddStock}
      />
      {activeVariant && (
        <ProductVariantDetailModal 
          variantId={activeVariant.id} 
          onClose={() => setActiveVariant(null)} 
          onVariantSave={handleSaveVariant}
        />
      )}
      {activeProduct && (
        <ProductDetailModal 
          product={activeProduct} 
          onClose={() => setActiveProduct(null)} 
          onProductSave={handleSaveProduct}
        />
      )}
      <ConfirmDelete
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={confirmDeleteItems}
        title={deleteType === 'variants' ? t("delete_variants") : t("delete_products")}
        message={deleteType === 'variants' 
          ? `Are you sure you want to delete ${selectedItems.length} ${selectedItems.length > 1 ? 'variants' : 'variant'}? This action cannot be undone.`
          : `Are you sure you want to delete ${selectedItems.length} ${selectedItems.length > 1 ? 'products' : 'product'}? This action cannot be undone.`
        }
        isDeleting={isDeleting}
        deleteButtonText={t("delete")}
      />
      <div className="bg-white rounded-[28px] h-full flex flex-col p-0">
        <div className="flex justify-between border-b border-gray-100 pb-4 px-4 pt-4">
          <h2 className="text-xl font-semibold m-0">{t("product")}</h2>
          <AddButton 
            onClick={() => setShowAddStockModal(true)}
            text="Top up stock"
          />
        </div>
        
        <div className="sm:hidden flex flex-col flex-1 min-h-0">
          <ProductsMenu
            menuItems={menuItems}
            selectedIndex={selectedIndex}
            setSelectedIndex={setSelectedIndex}
            loadingProducts={loading}
          />
          <div className="flex-1 p-4 bg-cal-pagebg overflow-auto">
            {selectedIndex === 0 && (
              <ProductStatistics 
                products={products} 
                loading={loading} 
                salonId={salon.id} 
                onVariantClick={setActiveVariant}
              />
            )}
            {selectedIndex === 1 && (
              <ProductInventory 
                products={products} 
                loading={loading} 
                variants={variants} 
                variantsLoading={variantsLoading} 
                onAdd={onAdd} 
                onAddVariant={onAddVariant} 
                onDeleteSelected={handleDeleteSelectedItems}
                onVariantClick={setActiveVariant}
                onProductClick={setActiveProduct}
              />
            )}
            {selectedIndex === 2 && <ProductsOrders />}
          </div>
        </div>

        <div className="hidden sm:flex flex-1 min-h-0">
          <ProductsMenu
            menuItems={menuItems}
            selectedIndex={selectedIndex}
            setSelectedIndex={setSelectedIndex}
            loadingProducts={loading}
          />
          <div className="flex-1 p-4 bg-cal-pagebg">
            {selectedIndex === 0 && (
              <ProductStatistics 
                products={products} 
                loading={loading} 
                salonId={salon.id} 
                onVariantClick={setActiveVariant}
              />
            )}
            {selectedIndex === 1 && (
              <ProductInventory 
                products={products} 
                loading={loading} 
                variants={variants} 
                variantsLoading={variantsLoading} 
                onAdd={onAdd} 
                onAddVariant={onAddVariant} 
                onDeleteSelected={handleDeleteSelectedItems}
                onVariantClick={setActiveVariant}
                onProductClick={setActiveProduct}
              />
            )}
            {selectedIndex === 2 && <ProductsOrders />}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Parent;