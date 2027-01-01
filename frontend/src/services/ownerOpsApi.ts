import { apiFetch } from "./api";

function getAuthHeaders(): HeadersInit {
  const token = typeof window !== "undefined" ? localStorage.getItem("localhub_token") : null;
  return token ? { Authorization: `Basic ${token}` } : {};
}

export interface LeaseApiItem {
  id: number;
  propertyTitle: string;
  tenantName: string;
  tenantEmail: string | null;
  tenantPhone: string | null;
  moveInDate: string;
  leaseEndDate: string;
  monthlyRent: number;
  depositAmount: number;
  status: "ACTIVE" | "ENDED" | "RENEWAL_DUE";
  leaseDaysLeft: number;
}

export interface RentPaymentApiItem {
  id: number;
  leaseId: number | null;
  tenantName: string;
  tenantPhone: string | null;
  propertyTitle: string;
  billingMonth: string;
  monthlyAmount: number;
  paid: boolean;
  paidAt: string | null;
}

export interface OwnerNoteApiItem {
  id: number;
  title: string;
  content: string | null;
  mediaName: string | null;
  mediaType: string | null;
  createdAt: string;
}

export const ownerOpsApi = {
  // Leases
  async getLeases(): Promise<LeaseApiItem[]> {
    const res = await apiFetch<LeaseApiItem[]>("/owner/leases", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async createLease(payload: {
    propertyTitle: string;
    tenantName: string;
    tenantEmail?: string;
    tenantPhone?: string;
    moveInDate: string;
    leaseEndDate: string;
    monthlyRent: number;
    depositAmount: number;
  }): Promise<LeaseApiItem> {
    const res = await apiFetch<LeaseApiItem>("/owner/leases", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateLeaseStatus(id: number, status: string): Promise<LeaseApiItem> {
    const res = await apiFetch<LeaseApiItem>(`/owner/leases/${id}/status`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    return res.data;
  },

  // Rent Payments
  async getPayments(): Promise<RentPaymentApiItem[]> {
    const res = await apiFetch<RentPaymentApiItem[]>("/owner/payments", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async createPayment(payload: {
    leaseId?: number;
    tenantName: string;
    tenantPhone?: string;
    propertyTitle: string;
    billingMonth: string;
    monthlyAmount: number;
    paid: boolean;
  }): Promise<RentPaymentApiItem> {
    const res = await apiFetch<RentPaymentApiItem>("/owner/payments", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async setPaymentPaid(id: number, paid: boolean): Promise<RentPaymentApiItem> {
    const res = await apiFetch<RentPaymentApiItem>(`/owner/payments/${id}`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ paid }),
    });
    return res.data;
  },

  // Notes
  async getNotes(): Promise<OwnerNoteApiItem[]> {
    const res = await apiFetch<OwnerNoteApiItem[]>("/owner/notes", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async createNote(payload: {
    title: string;
    content?: string;
    mediaName?: string;
    mediaType?: string;
  }): Promise<OwnerNoteApiItem> {
    const res = await apiFetch<OwnerNoteApiItem>("/owner/notes", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async deleteNote(id: number): Promise<void> {
    await apiFetch<void>(`/owner/notes/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
  },
};
