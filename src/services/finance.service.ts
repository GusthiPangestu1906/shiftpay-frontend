import { apiRequest } from "./api.client";
import type { FinanceStats, FinanceTarget, FinanceTransaction } from "../types";

export const financeService = {
  getStats: () => apiRequest<FinanceStats>("/finance/stats"),
  listTargets: () => apiRequest<FinanceTarget[]>("/finance/targets"),
  createTarget: (payload: {
    title: string;
    type?: string;
    amount: number;
    startDate?: string;
    endDate?: string;
    description?: string;
  }) => apiRequest<FinanceTarget>("/finance/targets", { method: "POST", body: JSON.stringify(payload) }),
  deleteTarget: (id: number) => apiRequest<void>(`/finance/targets/${id}`, { method: "DELETE" }),
  listTransactions: () => apiRequest<FinanceTransaction[]>("/finance/transactions"),
  createTransaction: (payload: { type: "income" | "expense"; category: string; amount: number; description?: string }) =>
    apiRequest<FinanceTransaction>("/finance/transactions", { method: "POST", body: JSON.stringify(payload) }),
};
