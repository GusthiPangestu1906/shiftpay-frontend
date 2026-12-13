import { apiRequest } from "./api.client";
import type { PayrollRecord } from "../types";

export const payrollService = {
  list: () => apiRequest<PayrollRecord[]>("/payroll"),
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
