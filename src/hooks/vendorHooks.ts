import { useQuery } from "@tanstack/react-query";
import {
  getMonthlySummary,
  getPendingVendorMembers,
  getVendorUsers,
} from "../services/vendorService";

export const useVendorUsers = (
  vendorId: number,
  month: number,
  year: number,
  status?: "pending" | "paid" | "all",
  search?: string,
) => {
  return useQuery({
    queryKey: ["vendor-users", vendorId, month, year, status, search],

    queryFn: () => getVendorUsers(vendorId, month, year, status, search),

    enabled: !!vendorId,
  });
};

export const usePendingVendorMembers = (
  vendorId: number,
  month: number,
  year: number,
  search?: string,
) => {
  return useQuery({
    queryKey: ["pending-vendor-members", vendorId, month, year, search],
    queryFn: () => getPendingVendorMembers(vendorId, month, year, search),
    enabled: !!vendorId && !!month && !!year,
  });
};

export const useMonthlySummary = (
  vendorId: number,
  month: number,
  year: number,
) => {
  return useQuery({
    queryKey: ["monthly-summary", vendorId, month, year],
    queryFn: () => getMonthlySummary(vendorId, month, year),
    enabled: !!vendorId && !!month && !!year,
  });
};
