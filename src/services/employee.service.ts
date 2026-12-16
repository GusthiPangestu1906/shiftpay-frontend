import { apiRequest } from "./api.client";
import type { Employee } from "../types";

export interface EmployeePayload {
  roleId: number;
  name: string;
  email: string;
  position?: string;
  hourlyRate?: number;
  overtimeRate?: number;
  dailyWorkHours?: number;
  customScheduleId?: number | null;
}

export const employeeService = {
  list: () => apiRequest<Employee[]>("/employees"),
  create: (payload: EmployeePayload) =>
    apiRequest<Employee>("/employees", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: number, payload: EmployeePayload) =>
    apiRequest<Employee>(`/employees/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: number) => apiRequest<void>(`/employees/${id}`, { method: "DELETE" }),
};
