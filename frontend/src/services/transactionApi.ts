import { apiFetch } from "./api";
import { JobItem, QuotationItem } from "@/types/transaction";

function getAuthHeaders(): HeadersInit {
  const token = typeof window !== "undefined" ? localStorage.getItem("localhub_token") : null;
  return token ? { Authorization: `Basic ${token}` } : {};
}

export const transactionApi = {
  async createQuote(payload: {
    bookingId: number;
    inspectionCharge: number;
    labourCharge: number;
    materialsCharge: number;
    taxes: number;
    workDescription: string;
  }): Promise<QuotationItem> {
    const res = await apiFetch<QuotationItem>("/quotes", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async getCustomerQuotes(): Promise<QuotationItem[]> {
    const res = await apiFetch<QuotationItem[]>("/quotes/my", { headers: getAuthHeaders() });
    return res.data;
  },

  async getProfessionalQuotes(): Promise<QuotationItem[]> {
    const res = await apiFetch<QuotationItem[]>("/quotes/professional", { headers: getAuthHeaders() });
    return res.data;
  },

  async acceptQuote(id: number): Promise<QuotationItem> {
    const res = await apiFetch<QuotationItem>(`/quotes/${id}/accept`, {
      method: "POST",
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async rejectQuote(id: number): Promise<QuotationItem> {
    const res = await apiFetch<QuotationItem>(`/quotes/${id}/reject`, {
      method: "POST",
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async getCustomerJobs(): Promise<JobItem[]> {
    const res = await apiFetch<JobItem[]>("/jobs/my", { headers: getAuthHeaders() });
    return res.data;
  },

  async getProfessionalJobs(): Promise<JobItem[]> {
    const res = await apiFetch<JobItem[]>("/jobs/professional", { headers: getAuthHeaders() });
    return res.data;
  },

  async updateJobStatus(id: number, status: string, note?: string): Promise<JobItem> {
    const res = await apiFetch<JobItem>(`/jobs/${id}/status`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ status, note }),
    });
    return res.data;
  },
};

