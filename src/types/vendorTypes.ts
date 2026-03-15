
export type PaymentStatus = "PENDING" | "PAID";

export interface VendorUser {
  id: number;
  fullname: string;
  email: string;
  phone: string;
  userType: string;
  isActive: boolean;
  createdAt: string;
  paymentStatus: PaymentStatus;
}

export interface VendorUsersResponse {
  success: boolean;
  message: string;
  data: VendorUser[];
}

export interface PendingMember {
  id: number
  fullname: string
  phoneNumber: string
}

export interface PendingMembersResponse {
  success: boolean
  message: string
  data: PendingMember[]
}








export type MonthlyMember = {
  id: number;
  fullname: string;
  donationType: "ZAKAAT" | "SADAQAH" | "LILLAH" | "GENERAL" | null;
  amount: number;
  status: "PAID" | "PENDING";
};

export type CategoryTotals = {
  ZAKAAT: number;
  SADAQAH: number;
  LILLAH: number;
  GENERAL: number;
};


export type MonthlySummaryData = {
  totalAmount: number;
  paidMembers: number;
  pendingMembers: number;
  categoryTotals: CategoryTotals;
  members: MonthlyMember[];
};

export type MonthlySummaryResponse = {
  success: boolean;
  message: string;
  data: MonthlySummaryData;
};