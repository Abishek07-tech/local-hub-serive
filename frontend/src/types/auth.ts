export type UserRole = "CUSTOMER" | "OWNER" | "PROFESSIONAL" | "ADMIN";

export interface UserProfile {
  id: number;
  email: string;
  fullName: string;
  phone: string | null;
  active: boolean;
  roles: UserRole[];
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  role: "CUSTOMER" | "OWNER" | "PROFESSIONAL";
}

export interface LoginPayload {
  email: string;
  password: string;
}

