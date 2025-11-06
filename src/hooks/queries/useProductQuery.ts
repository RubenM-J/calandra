import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  fetchProductBaseById, 
  fetchAllProductBasesBySalonId,
  createProductBase,
  updateProductBaseById,
  deleteProductBaseById
} from "../../api/product/product";
import { Product, ProductRequest } from "../../types/product";

export function useBaseProductQuery(productId: string | null) {
  return useQuery<Product, Error>({
    queryKey: ["product", productId],
    queryFn: async () => {
      if (!productId) throw new Error("Product ID is required");
      return await fetchProductBaseById(productId);
    },
    enabled: !!productId,
  });
}

export function useBaseProductsQuery(salonId: string | null) {
  return useQuery<Product[], Error>({
    queryKey: ["products", "salon", salonId],
    queryFn: async () => {
      if (!salonId) throw new Error("Salon ID is required");
      return await fetchAllProductBasesBySalonId(salonId);
    },
    enabled: !!salonId,
  });
}

export function useCreateProductMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ salonId, productData }: { salonId: string; productData: ProductRequest }) => {
      return await createProductBase(salonId, productData);
    },
    onSuccess: (_, { salonId }) => {
      queryClient.invalidateQueries({ queryKey: ["products", "salon", salonId] });
    },
  });
}

export function useUpdateProductMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ productId, productData }: { productId: string; productData: ProductRequest }) => {
      return await updateProductBaseById(productId, productData);
    },
    onSuccess: (_, { productId }) => {
      queryClient.invalidateQueries({ queryKey: ["product", productId] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useDeleteProductMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (productId: string) => {
      return await deleteProductBaseById(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}
