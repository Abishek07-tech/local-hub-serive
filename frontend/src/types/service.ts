export interface ServiceCategory {
  id: number;
  name: string;
  description: string | null;
}

export interface ServiceItem {
  id: number;
  category: ServiceCategory;
  name: string;
  description: string | null;
}

export interface AvailabilitySlot {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  available: boolean;
}

export interface ProfessionalProfile {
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
  availabilitySlots: AvailabilitySlot[];
}

export interface BookingItem {
  id: number;
  professionalId: number;
  professionalName: string;
  customerName: string;
  customerEmail: string;
  serviceName: string;
  locality: string;
  scheduledAt: string;
  problemDescription: string;
  status: "REQUESTED" | "ACCEPTED" | "REJECTED" | "SCHEDULED" | "COMPLETED";
  createdAt: string;
}

