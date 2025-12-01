export interface Product {
  id?: string;
  _id?: string;
  name: string;
  productValue: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductListResponse {
  data: Product[];
  currentPage?: number;
  totalPages?: number;
  totalCount?: number;
}

export interface ProductPayload {
  name: string;
  productValue: string;
  isActive: boolean;
}
