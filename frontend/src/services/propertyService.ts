import { apiFetch } from "./api";
import {
  CreateListingPayload,
  CreatePropertyPayload,
  ListingItem,
  LocationItem,
  PropertyItem,
} from "@/types/property";

function getAuthHeaders(): HeadersInit {
  const token = typeof window !== "undefined" ? localStorage.getItem("localhub_token") : null;
  return token ? { Authorization: `Basic ${token}` } : {};
}

export const propertyService = {
  async getLocations(): Promise<LocationItem[]> {
    const res = await apiFetch<LocationItem[]>("/locations");
    return res.data;
  },

  async createProperty(payload: CreatePropertyPayload): Promise<PropertyItem> {
    const res = await apiFetch<PropertyItem>("/properties", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async getMyProperties(): Promise<PropertyItem[]> {
    const res = await apiFetch<PropertyItem[]>("/properties/my", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async createListing(payload: CreateListingPayload): Promise<ListingItem> {
    const res = await apiFetch<ListingItem>("/listings", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async getMyListings(): Promise<ListingItem[]> {
    const res = await apiFetch<ListingItem[]>("/listings/my", {
      headers: getAuthHeaders(),
    });
    return res.data;
  },

  async updateListingStatus(id: number, status: string): Promise<ListingItem> {
    const res = await apiFetch<ListingItem>(`/listings/${id}/status`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    return res.data;
  },

  async searchPublicListings(params: {
    locationId?: string;
    maxRent?: string;
    bedrooms?: string;
    propertyType?: string;
  }): Promise<ListingItem[]> {
    const query = new URLSearchParams();
    if (params.locationId) query.set("locationId", params.locationId);
    if (params.maxRent) query.set("maxRent", params.maxRent);
    if (params.bedrooms) query.set("bedrooms", params.bedrooms);
    if (params.propertyType) query.set("propertyType", params.propertyType);
    const qs = query.toString();
    const res = await apiFetch<ListingItem[]>(`/listings${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async getPublicListingById(id: number): Promise<ListingItem> {
    const res = await apiFetch<ListingItem>(`/listings/${id}`);
    return res.data;
  },
};

