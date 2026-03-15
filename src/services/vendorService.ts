import { api } from "../api/axios";
import {
  MonthlySummaryData,
  MonthlySummaryResponse,
  PendingMember,
  PendingMembersResponse,
  VendorUser,
  VendorUsersResponse,
} from "../types/vendorTypes";

export const getVendorUsers = async (
  vendorId: number,
  month: number,
  year: number,
  status?: "pending" | "paid" | "all",
  search?: string,
): Promise<VendorUser[]> => {
  const res = await api.get<VendorUsersResponse>(
    `/vendor/vendorId/${vendorId}/users`,
    {
      params: {
        month,
        year,
        status,
        search,
      },
    },
  );

  return res.data.data;
};

export const getPendingVendorMembers = async (
  vendorId: number,
  month: number,
  year: number,
  search?: string,
): Promise<PendingMember[]> => {
  const res = await api.get<PendingMembersResponse>(
    `/vendor/vendorId/${vendorId}/pending-members`,
    {
      params: {
        month,
        year,
        search,
      },
    },
  );

  return res.data.data;
};

export const getMonthlySummary = async (
  vendorId: number,
  month: number,
  year: number,
): Promise<MonthlySummaryData> => {
  const res = await api.get<MonthlySummaryResponse>(
    `/vendor/vendorId/${vendorId}/monthly-summary`,
    {
      params: {
        month,
        year,
      },
    },
  );

  return res.data.data;
};
