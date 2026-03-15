export type DonationType =
  | "ZAKAAT"
  | "LILLAH"
  | "SADAQAH"
  | "GENERAL"

export interface CreateDonationPayload {
  userId: number
  vendorId: number
  amount: number
  donationType: DonationType,
  createdBy?: number,
}

export interface Donation {
  id: number
  userId: number
  vendorId: number
  amount: number
  donationType: DonationType
  status: "SUCCESS" | "PENDING" | "FAILED"
  createdAt: string
}

export interface CreateDonationResponse {
  success: boolean
  message: string
  data: Donation
}


export interface VendorMonthlyStats {
  month: number
  year: number
  monthTotal: number
  monthZakaat: number
  monthLillah: number
  monthSadaqah: number
  monthGeneral: number
  totalUsers: number
  totalPaidUsers: number
  totalPendingUsers: number
}

export interface VendorMonthlyStatsResponse {
  success: boolean
  message: string
  data: VendorMonthlyStats
}
