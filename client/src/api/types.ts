export type TransactionType = 'income' | 'expense';

export interface User {
  id: number;
  name: string;
  email: string;
  currency: string;
  created_at?: string;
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
  userId?: number | null;
  isCustom?: boolean;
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

export interface MonthlyAnalyticsPoint {
  month: string;
  income: number;
  expense: number;
  net: number;
  savingsRate: number;
}

export interface MonthlyAnalyticsResponse {
  months: MonthlyAnalyticsPoint[];
  summary: {
    totalIncome: number;
    totalExpense: number;
    net: number;
    savingsRate: number;
  };
}

export type BudgetStatus = 'On Track' | '80% Warning' | 'Over Budget';

export interface BudgetItem {
  id: number;
  userId: number;
  categoryId: number;
  categoryName: string;
  monthYear: string;
  monthlyLimit: number;
  spent: number;
  percentage: number;
  status: BudgetStatus;
}

export type RecurringFrequency = 'weekly' | 'monthly' | 'yearly';

export interface RecurringRule {
  id: number;
  userId: number;
  categoryId: number;
  categoryName: string;
  type: TransactionType;
  amount: number;
  description: string | null;
  frequency: RecurringFrequency;
  nextRunDate: string;
  active: boolean;
}

export interface CsvImportDryRunResult {
  dryRun: true;
  totalRows: number;
  validCount: number;
  invalidCount: number;
  errors: Array<{ path: string; message: string; code: string }>;
  preview: Array<{
    categoryId: number;
    categoryName: string;
    type: TransactionType;
    amount: number;
    description: string | null;
    date: string;
  }>;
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
