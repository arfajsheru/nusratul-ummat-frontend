import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createUser, getAllUserTypes, loginUser } from "../services/authServices";
import { useAuthStore } from "../store/authStore";

export const useLogin = () => {
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation({
    mutationFn: loginUser,

    onSuccess: async (data) => {
      await setAuth(data.user, data.vendor, data.accessToken,data.refreshToken );
    },
  });
};


export const useCreateUser = () => {

  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["create-user"],
    mutationFn: createUser,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["vendor-users"]
      })
    }
  })
}




export const useUserTypes = () => {
  return useQuery({
    queryKey: ["user-types"],
    queryFn: getAllUserTypes,
  })
}