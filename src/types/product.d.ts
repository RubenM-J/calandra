export interface Product {
  id: string;
  name: string;
  description: string;
  variantCount: number;
};

export interface ProductRequest {
  name: string;
  description: string;
}

export interface ProductVariant {
  id: string;
  productBaseId: string;
  attributes: any | null;
  price: number;
  stock: number;
  lowStockThreshold: number;
  purchasableByClients: boolean;
  displayName?: string;
}

export interface SelectedProductVariant extends ProductVariant {
  quantity: number;
}

export interface ProductVariantRequest {
    attributes: any | null;
    price: number;
    stock: number;
    lowStockThreshold: number;
    purchasableByClients: boolean;
}