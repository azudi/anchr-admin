import apiClient from "@/lib/apiClient";
import { Product, ProductListResponse, ProductPayload } from "@/types/product";

export async function fetchProducts(params?: {
  skip?: number;
  limit?: number;
  isActive?: boolean;
}) {
  const response = await apiClient.get<ProductListResponse>("/products", {
    params
  });
  return response.data;
}

export async function createProduct(payload: ProductPayload) {
  const response = await apiClient.post<{ message: string; product: Product }>(
    "/products",
    payload
  );
  return response.data.product;
}

export async function updateProduct(id: string, payload: Partial<ProductPayload>) {
  const response = await apiClient.patch<Product>(`/products/${id}`, payload);
  return response.data;
}

export async function deleteProduct(id: string) {
  await apiClient.delete(`/products/${id}`);
}
