import { api } from "../api/axios"
import { CreateDonationPayload, CreateDonationResponse, Donation, VendorMonthlyStats, VendorMonthlyStatsResponse } from "../types/donationTypes"

export const createManualDonation = async (
  data: CreateDonationPayload
): Promise<Donation> => {

  const res = await api.post<CreateDonationResponse>(
    "/donation/manual-donation",
    data
  )

  return res.data.data
}


export const getVendorMonthlyStats = async (
  vendorId: number,
  month: number,
  year: number
): Promise<VendorMonthlyStats> => {

  const res = await api.get<VendorMonthlyStatsResponse>(
    `/donation/vendor/${vendorId}/monthly-stats`,
    {
      params: {
        month,
        year,
      },
    }
  )

  return res.data.data
}