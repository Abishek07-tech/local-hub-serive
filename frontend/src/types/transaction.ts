export interface QuotationItem {
  id: number;
  bookingId: number;
  serviceName: string;
  customerName: string;
  professionalName: string;
  versionNumber: number;
  inspectionCharge: number;
  labourCharge: number;
  materialsCharge: number;
  taxes: number;
  totalAmount: number;
  workDescription: string;
  validUntil: string | null;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
}

export interface JobHistoryItem {
  fromStatus: string | null;
  toStatus: string;
  note: string | null;
  changedAt: string;
}

export interface JobItem {
  id: number;
  bookingId: number;
  quotationId: number;
  serviceName: string;
  customerName: string;
  professionalName: string;
  agreedTotal: number;
  status: "SCHEDULED" | "IN_PROGRESS" | "WAITING_FOR_APPROVAL" | "COMPLETED" | "CLOSED";
  notes: string | null;
  completedAt: string | null;
  history: JobHistoryItem[];
}

