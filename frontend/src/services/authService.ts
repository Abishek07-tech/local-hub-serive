import { apiFetch } from "./api";
import { LoginPayload, RegisterPayload, UserProfile } from "@/types/auth";

export const authService = {
  async register(payload: RegisterPayload): Promise<UserProfile> {
    const res = await apiFetch<UserProfile>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async login(payload: LoginPayload): Promise<UserProfile> {
    const res = await apiFetch<UserProfile>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async getCurrentUser(basicToken: string): Promise<UserProfile> {
    const res = await apiFetch<UserProfile>("/users/me", {
      headers: {
        Authorization: `Basic ${basicToken}`,
      },
    });
    return res.data;
  },

  async addRole(basicToken: string, role: "CUSTOMER" | "OWNER" | "PROFESSIONAL"): Promise<UserProfile> {
    const res = await apiFetch<UserProfile>("/users/me/roles", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicToken}`,
      },
      body: JSON.stringify({ role }),
    });
    return res.data;
  },
};

