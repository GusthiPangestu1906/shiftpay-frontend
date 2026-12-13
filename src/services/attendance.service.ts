import { apiRequest } from "./api.client";
import type { WorkLog } from "../types";

export const attendanceService = {
  list: () => apiRequest<WorkLog[]>("/attendance"),
  clockIn: (employeeId: number) =>
    apiRequest<WorkLog>("/attendance/clock-in", { method: "POST", body: JSON.stringify({ employeeId }) }),
  clockOut: (employeeId: number, standardHours = 8) =>
    apiRequest<WorkLog>("/attendance/clock-out", { method: "POST", body: JSON.stringify({ employeeId, standardHours }) }),
};
