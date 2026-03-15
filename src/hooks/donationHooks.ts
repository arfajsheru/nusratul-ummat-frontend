import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createManualDonation, getVendorMonthlyStats } from "../services/donationService"

export const useCreateDonation = () => {

  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["create-donation"],
    mutationFn: createManualDonation,

    onSuccess: () => {

      queryClient.invalidateQueries({
        queryKey: ["vendor-users"]
      })

      queryClient.invalidateQueries({
        queryKey: ["pending-vendor-members"]
      })

      queryClient.invalidateQueries({
        queryKey: ["vendor-charity-summary"]
      })
    }
  })
}



export const useVendorMonthlyStats = (
  vendorId: number,
  month: number,
  year: number
) => {

  return useQuery({
    queryKey: ["vendor-monthly-stats", vendorId, month, year],

    queryFn: () =>
      getVendorMonthlyStats(vendorId, month, year),

    enabled: !!vendorId && !!month && !!year,
  })
}