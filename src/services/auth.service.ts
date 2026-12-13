import { apiRequest } from "./api.client";
import type { User } from "../types";

interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
}

export const authService = {
  login: (email: string, password: string) =>
    apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (name: string, email: string, password: string) =>
    apiRequest<{ success: boolean; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),
  me: () => apiRequest<{ success: boolean; user: User }>("/auth/me"),
  logout: () => localStorage.removeItem("authToken"),
};
