import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminEmailApi, type AdminEmailListParams } from "../api/adminEmailApi";
import type { GuiThongBaoEmailPayload } from "../types/adminEmail";

export const useAdminEmailList = (params: AdminEmailListParams) => {
  return useQuery({
    queryKey: ["admin-email-list", params],
    queryFn: () => adminEmailApi.getList(params),
  });
};

export const useSendAdminEmail = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: GuiThongBaoEmailPayload) =>
      adminEmailApi.sendNew(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-email-list"] });
      queryClient.invalidateQueries({ queryKey: ["admin-thong-ke-8bc"] });
    },
  });
};

export const useRetryAdminEmail = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => adminEmailApi.retrySend(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-email-list"] });
      queryClient.invalidateQueries({ queryKey: ["admin-thong-ke-8bc"] });
    },
  });
};
