import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createCharityDistribution,
  getVendorCharity,
  getVendorCharitySummary,
} from "../services/charityService";

export const useVendorCharity = (vendorId: number) => {
  return useQuery({
    queryKey: ["vendor-charity", vendorId],
    queryFn: () => getVendorCharity(vendorId),

    enabled: !!vendorId,
  });
};

export const useCreateCharityDistribution = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCharityDistribution,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["vendor-charity"],
      });

      queryClient.invalidateQueries({
        queryKey: ["vendor-charity-summary"],
      });
    },
  });
};

export const useVendorCharitySummary = (vendorId: number) => {
  return useQuery({
    queryKey: ["vendor-charity-summary", vendorId],
    queryFn: () => getVendorCharitySummary(vendorId),
    enabled: !!vendorId,
  });
};
