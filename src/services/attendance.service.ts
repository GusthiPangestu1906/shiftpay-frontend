import { apiRequest } from "./api.client";
import type { AttendanceCorrection, WorkLog } from "../types";

export const attendanceService = {
  list: () => apiRequest<WorkLog[]>("/attendance"),
  clockIn: () => apiRequest<WorkLog>("/attendance/clock-in", { method: "POST" }),
  clockOut: () => apiRequest<WorkLog>("/attendance/clock-out", { method: "POST" }),
  listCorrections: () => apiRequest<AttendanceCorrection[]>("/attendance/corrections"),
  requestCorrection: (payload: {
    date: string;
    correctionType: "Missed Clock-In" | "Missed Clock-Out" | "Both";
    requestedClockInTime?: string;
    requestedClockOutTime?: string;
    reason: string;
    workLogId?: number;
  }) =>
    apiRequest<AttendanceCorrection>("/attendance/corrections", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  reviewCorrection: (id: number, approve: boolean, reviewNote = "") =>
    apiRequest<AttendanceCorrection>(`/attendance/corrections/${id}/review`, {
      method: "PATCH",
      body: JSON.stringify({ approve, reviewNote }),
    }),
};
