import { apiRequest } from "./api.client";
import type { WorkSchedule } from "../types";

export interface WorkSchedulePayload {
  name: string;
  workStartTime: string;
  workEndTime: string;
  dailyWorkHours: number;
  breakMinutes: number;
  gracePeriodMinutes: number;
  workDays: string;
  isFlexible: boolean;
}

export const scheduleService = {
  list: () => apiRequest<WorkSchedule[]>("/schedules"),
  create: (payload: WorkSchedulePayload) =>
    apiRequest<WorkSchedule>("/schedules", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: number, payload: WorkSchedulePayload) =>
    apiRequest<WorkSchedule>(`/schedules/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: number) => apiRequest<void>(`/schedules/${id}`, { method: "DELETE" }),
};
