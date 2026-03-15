export interface UserType {
  id: number
  name: string
}

export interface UserTypeResponse {
  success: boolean
  message: string
  data: UserType[]
}


export interface Vendor {
  id: number
  organizationName: string
  email: string
  phone: string
  isActive: boolean
  isVerified: boolean
  razorpayAccountId?: string | null
}

export interface User {
  id: number
  fullname: string
  email: string
  phone: string
  role: string
  userTypeId: number
  isActive: boolean
  isVerified: boolean
  createdAt: string
}

export interface AuthResponse {
  user: User
  vendor: Vendor
  accessToken: string
  refreshToken: string
}


export interface CreateUserInput {
  adminUserId: number
  fullname: string
  email: string
  phone: string
  userTypeId: number
  createdBy: number
}

export interface CreatedUser {
  id: number
  fullname: string
  email: string
  phone: string
  userTypeId: number
  createdBy: number
  createdAt: string
}

export interface CreateUserResponse {
  success: boolean
  message: string
  data: CreatedUser
}
