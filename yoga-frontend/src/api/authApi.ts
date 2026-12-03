import axiosClient from "./axiosClient";
import type {
  AuthResponse,
  LoginRequest,
  MeResponse,
  RegisterRequest,
  RegisterResponse,
} from "../types/auth";

export const authApi = {
  register: async (payload: RegisterRequest): Promise<RegisterResponse> => {
    const response = await axiosClient.post<RegisterResponse>(
      "/auth/register",
      payload,
    );
    return response.data;
  },

  login: async (payload: LoginRequest): Promise<AuthResponse> => {
    const response = await axiosClient.post<AuthResponse>(
      "/auth/login",
      payload,
    );
    return response.data;
  },

  getMe: async (): Promise<MeResponse> => {
    const response = await axiosClient.get<MeResponse>("/api/me");
    return response.data;
  },
};
