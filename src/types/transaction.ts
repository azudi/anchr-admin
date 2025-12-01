import { User } from "./user";

export type TransactionStatus =
  | "pending"
  | "completed"
  | "failed"
  | "refunded";
export type TransactionType =
  | "airtime"
  | "data"
  | "bill"
  | "cable"
  | "topUp"
  | "withdrawal"
  | "epins";

export interface Transaction {
  id?: string;
  _id?: string;
  reference: string;
  amount: number;
  status: TransactionStatus;
  type: TransactionType;
  createdAt: string;
  updatedAt?: string;
  user?: string | User;
  description?: string;
}

export interface PaginatedTransactionsResponse {
  data: Transaction[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
}

export type TransactionDetail = Omit<Transaction, "user"> & {
  user: User;
  providerReference?: string;
  charges?: number;
  metadata?: Record<string, unknown>;
};
