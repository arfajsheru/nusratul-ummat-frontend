import axios from "axios";

export const api = axios.create({
  baseURL: "http://192.168.0.139:4000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = null; // later zustand se lenge

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
