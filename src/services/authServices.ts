import { api } from "../api/axios"
import { AuthResponse, CreatedUser, CreateUserInput, CreateUserResponse, UserType, UserTypeResponse } from "../types/authTypes"

export const loginUser = async (data: {
  identifier: string
  password: string
}): Promise<AuthResponse> => {

  const res = await api.post("/auth/login", data)

  return res.data.data
}

export const createUser = async (
  data: CreateUserInput
): Promise<CreatedUser> => {

  const res = await api.post<CreateUserResponse>(
    "/auth/admin/create-user",
    data
  )

  return res.data.data
}


export const getAllUserTypes = async (): Promise<UserType[]> => {
  const res = await api.get<UserTypeResponse>("/types/getallusertype")

  return res.data.data
}