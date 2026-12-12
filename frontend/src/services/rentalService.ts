import { apiFetch } from "./api";
import { EnquiryItem, RentalCostItemDto, RentalCostVersion } from "@/types/rental";

function getAuthHeaders(): HeadersInit {
  const token = typeof window !== "undefined" ? localStorage.getItem("localhub_token") : null;
  return token ? { Authorization: `Basic ${token}` } : {};
}

export const rentalService = {
  async createCostVersion(
    listingId: number,
    payload: {
      monthlyRent: number;
      maintenance: number;
      deposit: number;
      brokerage: number;
      customItems: RentalCostItemDto[];
    }
  ): Promise<RentalCostVersion> {
    const res = await apiFetch<RentalCostVersion>(`/rental-costs/listing/${listingId}`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async getCostHistory(listingId: number): Promise<RentalCostVersion[]> {
    const res = await apiFetch<RentalCostVersion[]>(`/rental-costs/listing/${listingId}/history`, {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async submitEnquiry(listingId: number, message: string): Promise<EnquiryItem> {
    const res = await apiFetch<EnquiryItem>("/enquiries", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ listingId, message }),
    });
    return res.data;
  },

  async getMyEnquiries(): Promise<EnquiryItem[]> {
    const res = await apiFetch<EnquiryItem[]>("/enquiries/my", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async getOwnerEnquiries(): Promise<EnquiryItem[]> {
    const res = await apiFetch<EnquiryItem[]>("/enquiries/owner", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async replyToEnquiry(id: number, reply: string): Promise<EnquiryItem> {
    const res = await apiFetch<EnquiryItem>(`/enquiries/${id}/reply`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ reply }),
    });
    return res.data;
  },
};

