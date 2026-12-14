  import { apiRequest } from "./api.client";
import type { User } from "../types";

interface LoginResponse {
  success: boolean;
  requiresTotp?: boolean;
  email?: string;
  token?: string;
  user?: User;
}

interface RegisterResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    totpSecret: string;
    otpauthUri: string;
  };
}

export const authService = {
  login: (email: string, password: string, totpCode?: string) =>
    apiRequest<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, totpCode }),
    }),
  register: (email: string, password: string) =>
    apiRequest<RegisterResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  verifyTotpSetup: (email: string, code: string) =>
    apiRequest<{ success: boolean; token: string; user: User }>("/auth/totp/verify-setup", {
      method: "POST",
      body: JSON.stringify({ email, code }),
    }),
  setupTotp: () =>
    apiRequest<{ success: boolean; data: { totpSecret: string; otpauthUri: string; isTotpEnabled: boolean } }>("/auth/totp/setup"),
  me: () => apiRequest<{ success: boolean; user: User }>("/auth/me"),
  logout: () => localStorage.removeItem("authToken"),
};
