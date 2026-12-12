export interface RentalCostItemDto {
  label: string;
  amount: number;
  frequency: "MONTHLY" | "ONE_TIME";
}

export interface RentalCostVersion {
  id: number;
  listingId: number;
  versionNumber: number;
  monthlyRent: number;
  maintenance: number;
  deposit: number;
  brokerage: number;
  current: boolean;
  customItems: RentalCostItemDto[];
  estimatedMonthlyCost: number;
  initialPayment: number;
  createdAt: string;
}

export interface EnquiryItem {
  id: number;
  listingId: number;
  listingTitle: string;
  locality: string;
  customerName: string;
  customerEmail: string;
  message: string;
  status: string;
  ownerReply: string | null;
  snapshotMonthlyRent: number | null;
  snapshotDeposit: number | null;
  snapshotEstimatedMonthlyCost: number | null;
  snapshotInitialPayment: number | null;
  createdAt: string;
}

