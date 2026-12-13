import { apiFetch } from "./api";
import {
  AvailabilitySlot,
  BookingItem,
  ProfessionalProfile,
  ServiceCategory,
  ServiceItem,
} from "@/types/service";

function getAuthHeaders(): HeadersInit {
  const token = typeof window !== "undefined" ? localStorage.getItem("localhub_token") : null;
  return token ? { Authorization: `Basic ${token}` } : {};
}

export const serviceApi = {
  async getCategories(): Promise<ServiceCategory[]> {
    const res = await apiFetch<ServiceCategory[]>("/services/categories");
    return res.data;
  },

  async getServices(categoryId?: number): Promise<ServiceItem[]> {
    const qs = categoryId ? `?categoryId=${categoryId}` : "";
    const res = await apiFetch<ServiceItem[]>(`/services${qs}`);
    return res.data;
  },

  async searchProfessionals(params: {
    serviceId?: string;
    locationId?: string;
  }): Promise<ProfessionalProfile[]> {
    const query = new URLSearchParams();
    if (params.serviceId) query.set("serviceId", params.serviceId);
    if (params.locationId) query.set("locationId", params.locationId);
    const qs = query.toString();
    const res = await apiFetch<ProfessionalProfile[]>(`/professionals${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async getProfessionalById(id: number): Promise<ProfessionalProfile> {
    const res = await apiFetch<ProfessionalProfile>(`/professionals/${id}`);
    return res.data;
  },

  async getMyProfile(): Promise<ProfessionalProfile> {
    const res = await apiFetch<ProfessionalProfile>("/professionals/me", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async saveProfile(payload: {
    businessName?: string;
    bio?: string;
    experienceYears: number;
    business: boolean;
    serviceIds: number[];
    locationIds: number[];
  }): Promise<ProfessionalProfile> {
    const res = await apiFetch<ProfessionalProfile>("/professionals/profile", {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateAvailability(slots: AvailabilitySlot[]): Promise<ProfessionalProfile> {
    const res = await apiFetch<ProfessionalProfile>("/professionals/availability", {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(slots),
    });
    return res.data;
  },

  async createBooking(payload: {
    professionalId: number;
    serviceId: number;
    locationId: number;
    scheduledAt: string;
    problemDescription: string;
  }): Promise<BookingItem> {
    const res = await apiFetch<BookingItem>("/bookings", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async getMyBookings(): Promise<BookingItem[]> {
    const res = await apiFetch<BookingItem[]>("/bookings/my", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async getProfessionalBookings(): Promise<BookingItem[]> {
    const res = await apiFetch<BookingItem[]>("/bookings/professional", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async updateBookingStatus(id: number, status: string): Promise<BookingItem> {
    const res = await apiFetch<BookingItem>(`/bookings/${id}/status`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    return res.data;
  },
};

