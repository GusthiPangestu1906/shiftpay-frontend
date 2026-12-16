import { apiRequest } from "./api.client";
import type { RoleDefinition } from "../types";

export interface RolePayload {
  name: string;
  description: string;
  permissions: string[];
  minHourlyRate: number;
  defaultHourlyRate: number;
  maxHourlyRate: number;
  overtimeRate: number;
  dailyWorkHours: number;
  defaultScheduleId?: number | null;
}

export const roleService = {
  list: () => apiRequest<RoleDefinition[]>("/roles"),
  listPermissions: () => apiRequest<string[]>("/roles/permissions"),
  create: (payload: RolePayload) =>
    apiRequest<RoleDefinition>("/roles", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: number, payload: RolePayload) =>
    apiRequest<RoleDefinition>(`/roles/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: number) => apiRequest<void>(`/roles/${id}`, { method: "DELETE" }),
};
