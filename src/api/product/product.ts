import apiClient from "../config/apiClient";
import { ApiError } from "../config/apiError";
import { Product, ProductRequest, ProductVariant, ProductVariantRequest } from "../../types/product";

export async function fetchAllProductBasesBySalonId(
  salonId: string,
  signal?: AbortSignal
): Promise<Product[]> {
  try {
    const { data } = await apiClient.get<Product[]>(`/products/bases-by-salon/${salonId}`, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function createProductBase(
  salonId: string,
  body: ProductRequest,
  signal?: AbortSignal
): Promise<Product> {
  try {
    const { data } = await apiClient.post<Product>(`/products/bases?salonId=${salonId}`, body,{
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function updateProductBaseById(
  productId: string,
  body: ProductRequest,
  signal?: AbortSignal
): Promise<Product> {
  try {
    const { data } = await apiClient.put<Product>(`/products/bases/${productId}`, body, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function fetchProductBaseById(
  productId: string,
  signal?: AbortSignal
): Promise<Product> {
  try {
    const { data } = await apiClient.get<Product>(`/products/bases/${productId}`, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function deleteProductBaseById(
  productId: string,
  signal?: AbortSignal
): Promise<boolean> {
  try {
    const { data } = await apiClient.delete<boolean>(`/products/bases/${productId}`, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function fetchProductVariantsByBaseId(
  productId: string,
  signal?: AbortSignal
): Promise<ProductVariant[]> {
  try {
    const { data } = await apiClient.get<ProductVariant[]>(`/products/variants-by-base-product/${productId}`, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function fetchProductVariantById(
  variantId: string,
  signal?: AbortSignal
): Promise<ProductVariant> {
  try {
    const { data } = await apiClient.get<ProductVariant>(`/products/variant/${variantId}`, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function createProductVariant(
  productId: string,
  body: ProductVariantRequest,
  signal?: AbortSignal
): Promise<ProductVariantRequest> {
  try {
    const { data } = await apiClient.post<ProductVariant>(`/products/base/${productId}/variants`, body, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function updateProductVariantById(
  variantId: string,
  body: Partial<ProductVariant>,
  signal?: AbortSignal
): Promise<ProductVariant> {
  try {
    const { data } = await apiClient.put<ProductVariant>(`/products/variants/${variantId}`, body, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function deleteProductVariantById(
  variantId: string,
  signal?: AbortSignal
): Promise<boolean> {
  try {
    const { data } = await apiClient.delete<boolean>(`/products/variants/${variantId}`, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}

export async function fetchAllProductVariantsBySalonId(
  salonId: string,
  signal?: AbortSignal
): Promise<ProductVariant[]> {
  try {
    const { data } = await apiClient.get<ProductVariant[]>(`/products/variants-by-salon/${salonId}`, {
      signal,
    });
    return data;
  } catch (err) {
    throw err as ApiError;
  }
}