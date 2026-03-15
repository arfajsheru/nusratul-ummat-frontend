import * as SecureStore from "expo-secure-store";

export const saveStorage = async (key: string, value: string) => {
  await SecureStore.setItemAsync(key, value);
};

export const getStorage = async (key: string) => {
  return SecureStore.getItemAsync(key);
};

export const removeStorage = async (key: string) => {
  await SecureStore.deleteItemAsync(key);
};
