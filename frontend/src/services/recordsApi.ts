import { apiFetch } from "./api";

function getAuthHeaders(): HeadersInit {
  const token = typeof window !== "undefined" ? localStorage.getItem("localhub_token") : null;
  return token ? { Authorization: `Basic ${token}` } : {};
}

export interface DocumentItem {
  id: number;
  entityType: string;
  entityId: number;
  fileName: string;
  contentType: string;
  fileSize: number;
  createdAt: string;
}

export interface MaintenanceItem {
  id: number;
  title: string;
  description: string | null;
  status: string;
  cost: number;
  createdAt: string;
}

export interface ReviewApiItem {
  id: number;
  jobId: number;
  customerName: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export const recordsApi = {
  async savePassport(propertyId: number, notes: string) {
    return apiFetch(`/home-passports/property/${propertyId}`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ notes }),
    });
  },

  async getDocuments(entityType: string, entityId: number): Promise<DocumentItem[]> {
    const res = await apiFetch<DocumentItem[]>(`/documents/${entityType}/${entityId}`, {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async createMaintenance(propertyId: number, title: string, description: string, cost: number) {
    return apiFetch("/maintenance", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ propertyId, title, description, cost }),
    });
  },

  async getMaintenance(propertyId: number): Promise<MaintenanceItem[]> {
    const res = await apiFetch<MaintenanceItem[]>(`/maintenance/property/${propertyId}`, {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async submitReview(jobId: number, rating: number, comment: string) {
    return apiFetch("/reviews", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ jobId, rating, comment }),
    });
  },

  async getProfessionalReviews(professionalId: number): Promise<ReviewApiItem[]> {
    const res = await apiFetch<ReviewApiItem[]>(`/reviews/professional/${professionalId}`, {
      headers: getAuthHeaders(),
    });
    return res.data;
  },
};

