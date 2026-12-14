import { apiRequest } from "./api.client";
import type { DailyTask, DailyTaskStatus } from "../types";

export const taskService = {
  list: (params?: { employeeId?: number; date?: string; startDate?: string; endDate?: string }) => {
    const query = new URLSearchParams();
    if (params?.employeeId && params.employeeId > 0) query.set("employeeId", String(params.employeeId));
    if (params?.date) query.set("date", params.date);
    if (params?.startDate) query.set("startDate", params.startDate);
    if (params?.endDate) query.set("endDate", params.endDate);
    const qs = query.toString();
    return apiRequest<DailyTask[]>(`/tasks${qs ? `?${qs}` : ""}`);
  },
  create: (payload: {
    employeeId: number;
    projectName: string;
    title: string;
    date?: string;
    status?: DailyTaskStatus;
  }) => apiRequest<DailyTask>("/tasks", { method: "POST", body: JSON.stringify(payload) }),
  createBulk: (payload: {
    employeeId: number;
    projectName: string;
    titles: string[];
    date?: string;
  }) => apiRequest<DailyTask[]>("/tasks/bulk", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: number, payload: { projectName?: string; title?: string; status?: DailyTaskStatus }) =>
    apiRequest<DailyTask>(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  remove: (id: number) => apiRequest<void>(`/tasks/${id}`, { method: "DELETE" }),
};
