import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  fetchProductVariantsByBaseId,
  fetchAllProductVariantsBySalonId,
  fetchProductVariantById,
  createProductVariant,
  updateProductVariantById,
  deleteProductVariantById
} from "../../api/product/product";
import { ProductVariant, ProductVariantRequest } from "../../types/product";

export function useProductVariantsQuery(baseProductId: string | null) {
  return useQuery<ProductVariant[], Error>({
    queryKey: ["productVariants", baseProductId],
    queryFn: async () => {
      if (!baseProductId) throw new Error("Base product ID is required");
      return await fetchProductVariantsByBaseId(baseProductId);
    },
    enabled: !!baseProductId,
  });
}

export function useProductVariantQuery(variantId: string | null) {
  return useQuery<ProductVariant, Error>({
    queryKey: ["productVariant", variantId],
    queryFn: async () => {
      if (!variantId) throw new Error("Variant ID is required");
      return await fetchProductVariantById(variantId);
    },
    enabled: !!variantId,
  });
}

export function useAllProductVariantsBySalonIdQuery(salonId: string | null) {
  return useQuery<ProductVariant[], Error>({
    queryKey: ["productVariants", "salon", salonId],
    queryFn: async () => {
      if (!salonId) throw new Error("Salon ID is required");
      return await fetchAllProductVariantsBySalonId(salonId);
    },
    enabled: !!salonId,
  });
}

export function useCreateProductVariantMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ productId, variantData }: { productId: string; variantData: ProductVariantRequest }) => {
      return await createProductVariant(productId, variantData);
    },
    onSuccess: (_, { productId }) => {
      queryClient.invalidateQueries({ queryKey: ["productVariants", productId] });
      queryClient.invalidateQueries({ queryKey: ["productVariants", "salon"] });
    },
  });
}

export function useUpdateProductVariantMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ variantId, variantData }: { variantId: string; variantData: ProductVariantRequest }) => {
      return await updateProductVariantById(variantId, variantData);
    },
    onSuccess: (_, { variantId }) => {
      queryClient.invalidateQueries({ queryKey: ["productVariant", variantId] });
      queryClient.invalidateQueries({ queryKey: ["productVariants"] });
    },
  });
}

export function useDeleteProductVariantMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (variantId: string) => {
      return await deleteProductVariantById(variantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["productVariants"] });
    },
  });
}
