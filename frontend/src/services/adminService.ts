import { apiFetch } from "./api";

function getAuthHeaders(): HeadersInit {
  const token = typeof window !== "undefined" ? localStorage.getItem("localhub_token") : null;
  return token ? { Authorization: `Basic ${token}` } : {};
}

export interface AdminUser {
  id: number;
  email: string;
  fullName: string;
  phone: string | null;
  active: boolean;
  roles: string[];
  createdAt: string;
}

export interface AdminListing {
  id: number;
  propertyId: number;
  title: string;
  propertyType: string;
  bedrooms: number;
  addressLine: string;
  description: string | null;
  locationId: number;
  locality: string;
  city: string;
  ownerName: string;
  status: string;
  monthlyRent: number;
  maintenance: number;
  deposit: number;
  brokerage: number;
  estimatedMonthlyCost: number;
  initialPayment: number;
  lastConfirmedAt: string | null;
  publishedAt: string | null;
}

export interface AdminProfessional {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  businessName: string | null;
  bio: string | null;
  experienceYears: number;
  business: boolean;
  services: { id: number; name: string; categoryName: string }[];
  serviceAreas: { id: number; locality: string; pincode: string }[];
  availabilitySlots: {
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    available: boolean;
  }[];
}

export interface AdminDispute {
  id: number;
  job?: { id: number; [key: string]: unknown };
  raisedBy?: { id: number; fullName?: string; email?: string };
  reason: string;
  evidenceNotes?: string | null;
  status: string;
  resolutionNotes?: string | null;
  resolvedBy?: { id: number; fullName?: string; email?: string } | null;
  createdAt: string;
  updatedAt: string;
}

export const adminService = {
  async listUsers(): Promise<AdminUser[]> {
    const res = await apiFetch<AdminUser[]>("/admin/users", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async toggleUserActive(id: number): Promise<AdminUser> {
    const res = await apiFetch<AdminUser>(`/admin/users/${id}/toggle-active`, {
      method: "PATCH",
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async listListings(): Promise<AdminListing[]> {
    const res = await apiFetch<AdminListing[]>("/admin/listings", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async moderateListing(id: number, status: string): Promise<AdminListing> {
    const res = await apiFetch<AdminListing>(`/admin/listings/${id}/moderate`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    return res.data;
  },

  async listProfessionals(): Promise<AdminProfessional[]> {
    const res = await apiFetch<AdminProfessional[]>("/admin/professionals", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async listDisputes(): Promise<AdminDispute[]> {
    const res = await apiFetch<AdminDispute[]>("/admin/disputes", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },
};

