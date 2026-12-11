export interface LocationItem {
  id: number;
  city: string;
  locality: string;
  pincode: string;
}

export interface PropertyItem {
  id: number;
  ownerId: number;
  ownerName: string;
  locationId: number;
  locality: string;
  city: string;
  title: string;
  propertyType: string;
  bedrooms: number;
  addressLine: string;
  description: string | null;
  createdAt: string;
}

export interface CreatePropertyPayload {
  locationId: number;
  title: string;
  propertyType: string;
  bedrooms: number;
  addressLine: string;
  description?: string;
}

export interface ListingItem {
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
  status: "DRAFT" | "AVAILABLE" | "RENTED" | "UNAVAILABLE";
  monthlyRent: number;
  maintenance: number;
  deposit: number;
  brokerage: number;
  estimatedMonthlyCost: number;
  initialPayment: number;
  lastConfirmedAt: string | null;
  publishedAt: string | null;
}

export interface CreateListingPayload {
  propertyId: number;
  monthlyRent: number;
  maintenance: number;
  deposit: number;
  brokerage: number;
  publishNow: boolean;
}

