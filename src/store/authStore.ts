import { create } from "zustand"
import { User, Vendor } from "../types/authTypes"
import { getStorage, removeStorage, saveStorage } from "../utils/helper"

interface AuthState {
  user: User | null
  vendor: Vendor | null
  accessToken: string | null
  refreshToken: string | null
  isLoading: boolean

  setAuth: (
    user: User,
    vendor: Vendor,
    accessToken: string,
    refreshToken: string
  ) => Promise<void>

  logout: () => Promise<void>
  loadSession: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  vendor: null,
  accessToken: null,
  refreshToken: null,
  isLoading: true,

  setAuth: async (user, vendor, accessToken, refreshToken) => {
    await saveStorage("accessToken", accessToken)
    await saveStorage("refreshToken", refreshToken)
    await saveStorage("user", JSON.stringify(user))
    await saveStorage("vendor", JSON.stringify(vendor))

    set({
      user,
      vendor,
      accessToken,
      refreshToken,
    })
  },

  logout: async () => {
    await removeStorage("accessToken")
    await removeStorage("refreshToken")
    await removeStorage("user")
    await removeStorage("vendor")

    set({
      user: null,
      vendor: null,
      accessToken: null,
      refreshToken: null,
    })
  },

  loadSession: async () => {
    try {
      const accessToken = await getStorage("accessToken")
      const refreshToken = await getStorage("refreshToken")
      const userRaw = await getStorage("user")
      const vendorRaw = await getStorage("vendor")

      const user: User | null = userRaw ? JSON.parse(userRaw) : null
      const vendor: Vendor | null = vendorRaw ? JSON.parse(vendorRaw) : null

      set({
        accessToken: accessToken ?? null,
        refreshToken: refreshToken ?? null,
        user,
        vendor,
        isLoading: false,
      })
    } catch (e) {
      set({ isLoading: false })
    }
  },
}))