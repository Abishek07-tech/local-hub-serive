import { apiFetch } from "./api";

function getAuthHeaders(): HeadersInit {
  const token = typeof window !== "undefined" ? localStorage.getItem("localhub_token") : null;
  return token ? { Authorization: `Basic ${token}` } : {};
}

export interface ShortlistApiItem {
  id: number;
  listingId: number;
  title: string;
  locality: string;
  bedrooms: number;
  monthlyRent: number;
  deposit: number;
  maintenance: number;
  status: string;
  createdAt: string;
}

export interface PropertyVisitApiItem {
  id: number;
  listingId: number;
  listingTitle: string;
  locality: string;
  address: string;
  visitType: "PHYSICAL" | "VIDEO";
  visitDate: string;
  timeSlot: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
  notes: string | null;
  createdAt: string;
}

export interface SavedAlertApiItem {
  id: number;
  locality: string | null;
  purpose: string | null;
  bedrooms: number | null;
  furnishing: string | null;
  maxRent: number | null;
  tenantType: string | null;
  active: boolean;
  createdAt: string;
}

export interface ChecklistApiItem {
  id: number;
  itemKey: string;
  completed: boolean;
  updatedAt: string;
}

export const engagementApi = {
  // Shortlists
  async getShortlists(): Promise<ShortlistApiItem[]> {
    const res = await apiFetch<ShortlistApiItem[]>("/engagement/shortlists", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async addShortlist(listingId: number): Promise<ShortlistApiItem> {
    const res = await apiFetch<ShortlistApiItem>(`/engagement/shortlists/${listingId}`, {
      method: "POST",
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async removeShortlist(listingId: number): Promise<void> {
    await apiFetch<void>(`/engagement/shortlists/${listingId}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
  },

  // Visits
  async getMyVisits(): Promise<PropertyVisitApiItem[]> {
    const res = await apiFetch<PropertyVisitApiItem[]>("/engagement/visits/my", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async getOwnerVisits(): Promise<PropertyVisitApiItem[]> {
    const res = await apiFetch<PropertyVisitApiItem[]>("/engagement/visits/owner", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async createVisit(payload: {
    listingId: number;
    visitType: "PHYSICAL" | "VIDEO";
    visitDate: string;
    timeSlot: string;
    notes?: string;
  }): Promise<PropertyVisitApiItem> {
    const res = await apiFetch<PropertyVisitApiItem>("/engagement/visits", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateVisitStatus(id: number, status: string): Promise<PropertyVisitApiItem> {
    const res = await apiFetch<PropertyVisitApiItem>(`/engagement/visits/${id}/status`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    return res.data;
  },

  // Saved Alerts
  async getAlerts(): Promise<SavedAlertApiItem[]> {
    const res = await apiFetch<SavedAlertApiItem[]>("/engagement/alerts", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async createAlert(payload: {
    locality?: string;
    purpose?: string;
    bedrooms?: number;
    furnishing?: string;
    maxRent?: number;
    tenantType?: string;
  }): Promise<SavedAlertApiItem> {
    const res = await apiFetch<SavedAlertApiItem>("/engagement/alerts", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async deleteAlert(id: number): Promise<void> {
    await apiFetch<void>(`/engagement/alerts/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
  },

  // Move-In Checklist
  async getChecklist(): Promise<ChecklistApiItem[]> {
    const res = await apiFetch<ChecklistApiItem[]>("/engagement/checklist", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async toggleChecklist(itemKey: string, completed: boolean): Promise<ChecklistApiItem> {
    const res = await apiFetch<ChecklistApiItem>("/engagement/checklist", {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({ itemKey, completed }),
    });
    return res.data;
  },
};
