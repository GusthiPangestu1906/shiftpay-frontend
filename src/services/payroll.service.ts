import { apiRequest } from "./api.client";
import type { PayrollRecord, WorkSummary } from "../types";

export const payrollService = {
  list: () => apiRequest<PayrollRecord[]>("/payroll"),
  workSummary: (employeeId: number, periodStart: string, periodEnd: string) => {
    const params = new URLSearchParams({
      employeeId: String(employeeId),
      periodStart,
      periodEnd,
    });
    return apiRequest<WorkSummary>(`/payroll/work-summary?${params.toString()}`);
  },
  calculate: (payload: {
    employeeId: number;
    employeeName?: string;
    periodStart: string;
    periodEnd: string;
    regularHours: number;
    overtimeHours: number;
    hourlyRate: number;
    overtimeRate: number;
    deductions: number;
  }) => apiRequest<PayrollRecord>("/payroll/calculate", { method: "POST", body: JSON.stringify(payload) }),
  markAsPaid: (id: number) => apiRequest<PayrollRecord>(`/payroll/${id}/pay`, { method: "PATCH" }),
};
