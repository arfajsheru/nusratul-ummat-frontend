import { api } from "../api/axios"
import { CharityDistribution, CreateCharityDistributionInput, CreateCharityResponse, VendorCharity, VendorCharityResponse, VendorCharitySummary, VendorCharitySummaryResponse } from "../types/charityTypes"

export const getVendorCharity = async (
  vendorId: number
): Promise<VendorCharity[]> => {

  const res = await api.get<VendorCharityResponse>(
    `/charity/vendor-charity/${vendorId}`
  )

  return res.data.data;
}

export const createCharityDistribution = async (
  data: CreateCharityDistributionInput
): Promise<CharityDistribution> => {

  const res = await api.post<CreateCharityResponse>(
    "/charity/create-charity",
    data
  )

  return res.data.data
}

export const getVendorCharitySummary = async (
  vendorId: number
): Promise<VendorCharitySummary> => {

  const res = await api.get<VendorCharitySummaryResponse>(
    `/charity/vendor-charity-summary/${vendorId}`
  )

  return res.data.data
}