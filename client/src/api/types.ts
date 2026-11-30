export type TransactionType = 'income' | 'expense';

export interface User {
  id: number;
  name: string;
  email: string;
  currency: string;
  createdAt?: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
}

export interface Category {
  id: number;
  name: string;
  type: TransactionType;
}

export interface Transaction {
  id: number;
  userId: number;
  categoryId: number;
  categoryName: string;
  type: TransactionType;
  amount: number;
  description: string | null;
  date: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginatedTransactions {
  items: Transaction[];
  page: number;
  pageSize: number;
  totalCount: number;
}

export interface SpendingItem {
  categoryId: number;
  categoryName: string;
  total: number;
}

export interface Goal {
  id: number;
  userId: number;
  name: string;
  targetAmount: number;
  currentAmount: number;
  monthlyContribution: number | null;
  deadline: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiErrorDetail {
  path: string;
  message: string;
  code: string;
}

export interface ApiErrorEnvelope {
  error: string;
  code: string;
  details?: ApiErrorDetail[];
}
