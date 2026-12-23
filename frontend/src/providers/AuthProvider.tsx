"use client";

import { createContext, ReactNode, useContext, useState } from "react";
import { LoginPayload, RegisterPayload, UserProfile, UserRole } from "@/types/auth";
import { authService } from "@/services/authService";

interface AuthContextValue {
  user: UserProfile | null;
  activeRole: UserRole | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<UserProfile>;
  register: (payload: RegisterPayload) => Promise<UserProfile>;
  switchOrAddRole: (role: "CUSTOMER" | "OWNER" | "PROFESSIONAL") => Promise<UserProfile>;
  logout: () => void;
  getDashboardPath: (roles?: UserRole[]) => string;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_USER_KEY = "localhub_user";
const STORAGE_TOKEN_KEY = "localhub_token";
const STORAGE_ACTIVE_ROLE_KEY = "localhub_active_role";

function pickDefaultRole(roles: UserRole[]): UserRole {
  if (roles.includes("ADMIN")) return "ADMIN";
  if (roles.includes("OWNER")) return "OWNER";
  if (roles.includes("PROFESSIONAL")) return "PROFESSIONAL";
  return "CUSTOMER";
}

function pathForRole(role: UserRole): string {
  if (role === "ADMIN") return "/admin/dashboard";
  if (role === "OWNER") return "/owner/dashboard";
  if (role === "PROFESSIONAL") return "/professional/dashboard";
  return "/customer/dashboard";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    if (typeof window === "undefined") return null;
    const savedUser = localStorage.getItem(STORAGE_USER_KEY);
    const savedToken = localStorage.getItem(STORAGE_TOKEN_KEY);
    if (savedUser && savedToken) {
      try {
        return JSON.parse(savedUser) as UserProfile;
      } catch {
        localStorage.removeItem(STORAGE_USER_KEY);
        localStorage.removeItem(STORAGE_TOKEN_KEY);
      }
    }
    return null;
  });
  const [activeRole, setActiveRole] = useState<UserRole | null>(() => {
    if (typeof window === "undefined") return null;
    const saved = localStorage.getItem(STORAGE_ACTIVE_ROLE_KEY) as UserRole | null;
    return saved || null;
  });
  const isLoading = false;

  const login = async (payload: LoginPayload): Promise<UserProfile> => {
    const profile = await authService.login(payload);
    const token = btoa(`${payload.email}:${payload.password}`);
    const defaultRole = pickDefaultRole(profile.roles);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(profile));
    localStorage.setItem(STORAGE_TOKEN_KEY, token);
    localStorage.setItem(STORAGE_ACTIVE_ROLE_KEY, defaultRole);
    setUser(profile);
    setActiveRole(defaultRole);
    return profile;
  };

  const register = async (payload: RegisterPayload): Promise<UserProfile> => {
    return authService.register(payload);
  };

  const switchOrAddRole = async (role: "CUSTOMER" | "OWNER" | "PROFESSIONAL"): Promise<UserProfile> => {
    const token = localStorage.getItem(STORAGE_TOKEN_KEY);
    if (!token) throw new Error("Not authenticated");
    localStorage.setItem(STORAGE_ACTIVE_ROLE_KEY, role);
    setActiveRole(role);
    if (user && user.roles.includes(role)) {
      return user;
    }
    const updated = await authService.addRole(token, role);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(updated));
    setUser(updated);
    return updated;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_USER_KEY);
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_ACTIVE_ROLE_KEY);
    setUser(null);
    setActiveRole(null);
  };

  const getDashboardPath = (roles?: UserRole[]): string => {
    if (roles && roles.length > 0) {
      return pathForRole(pickDefaultRole(roles));
    }
    if (activeRole) {
      return pathForRole(activeRole);
    }
    return pathForRole(pickDefaultRole(user?.roles ?? []));
  };

  return (
    <AuthContext.Provider value={{ user, activeRole, isLoading, login, register, switchOrAddRole, logout, getDashboardPath }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
