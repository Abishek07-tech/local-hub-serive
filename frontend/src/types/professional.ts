export type AvailabilityStatus = "AVAILABLE" | "BUSY";

export type BookingRequestStatus = "NEW" | "ACCEPTED" | "DECLINED" | "QUOTED";

export type QuoteStatus = "PENDING" | "ACCEPTED" | "REJECTED";

export type JobStatus = "SCHEDULED" | "ON_THE_WAY" | "IN_PROGRESS" | "COMPLETED";

export type VerificationStatus = "VERIFIED" | "PENDING" | "NOT_SUBMITTED";

export interface ScheduleSlot {
  day: string;
  enabled: boolean;
  startTime: string;
  endTime: string;
}

export interface ProfessionalProfile {
  fullName: string;
  title: string;
  bio: string;
  phone: string;
  skills: string[];
  localities: string[];
  inspectionFee: number;
  availability: AvailabilityStatus;
  verificationStatus: VerificationStatus;
  idDocumentName?: string;
  schedule: ScheduleSlot[];
}

export interface BookingRequest {
  id: number;
  customerName: string;
  serviceName: string;
  locality: string;
  address: string;
  problemDescription: string;
  preferredDate: string;
  preferredSlot: string;
  photoLabels: string[];
  status: BookingRequestStatus;
  createdAt: string;
}

export interface ItemizedQuote {
  id: number;
  bookingId: number;
  customerName: string;
  serviceName: string;
  locality: string;
  inspectionCharge: number;
  labourCharge: number;
  materialCharge: number;
  totalAmount: number;
  workDescription: string;
  status: QuoteStatus;
  createdAt: string;
}

export interface ProfessionalJob {
  id: number;
  quoteId: number;
  customerName: string;
  serviceName: string;
  locality: string;
  address: string;
  scheduledDate: string;
  scheduledSlot: string;
  agreedAmount: number;
  status: JobStatus;
  completionPin: string;
  completionNotes?: string;
  beforePhotoName?: string;
  afterPhotoName?: string;
  completedAt?: string;
}

export interface Payout {
  id: number;
  jobId: number;
  customerName: string;
  serviceName: string;
  grossAmount: number;
  platformFeeRate: number;
  platformFee: number;
  netPayout: number;
  status: "PAID" | "PROCESSING";
  paidDate: string;
}

export interface ProfessionalReview {
  id: number;
  customerName: string;
  serviceName: string;
  locality: string;
  rating: number;
  comment: string;
  tags: string[];
  createdAt: string;
}

