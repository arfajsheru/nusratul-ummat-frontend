export type CharityType = "ZAKAAT" | "SADAQAH";

export type CharityPurpose =
  | "MEDICINE"
  | "FOOD"
  | "EDUCATION"
  | "GENERAL";

export interface VendorCharity {
  id: number
  name: string
  charityType: CharityType
  purpose: CharityPurpose
  amount: number
  vendorId: number
  notes: string
  createdBy: number
  distributionDate: string
  createdAt: string
}

export interface VendorCharityResponse {
  success: boolean
  message: string
  data: VendorCharity[]
}


export interface CreateCharityDistributionInput {
  vendorId: number
  name: string
  amount: number
  notes: string
  charityType: CharityType
  purpose: CharityPurpose
  createdBy: number
}

export interface CharityDistribution {
  id: number
  name: string
  charityType: CharityType
  purpose: CharityPurpose
  amount: number
  vendorId: number
  notes: string
  createdBy: number
  distributionDate: string
  createdAt: string
}

export interface CreateCharityResponse {
  success: boolean
  message: string
  data: CharityDistribution
}


export interface VendorCharitySummary {
  totalDonations: number
  totalDistributed: number
  remainingBalance: number
  totalFamilies: number
}

export interface VendorCharitySummaryResponse {
  success: boolean
  message: string
  data: VendorCharitySummary
}
