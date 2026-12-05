import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminPhongTapApi,
  type GetAdminPhongTapParams,
} from "../api/adminPhongTapApi";
import type { AdminPhongTapFormValues } from "../types/adminPhongTap";

const ADMIN_PHONG_TAP_KEY = ["admin-phong-tap"];

export const useAdminPhongTapList = (params: GetAdminPhongTapParams) => {
  return useQuery({
    queryKey: [...ADMIN_PHONG_TAP_KEY, params],
    queryFn: () => adminPhongTapApi.getList(params),
  });
};

export const useCreatePhongTap = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: AdminPhongTapFormValues) =>
      adminPhongTapApi.create(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_PHONG_TAP_KEY });
      queryClient.invalidateQueries({ queryKey: ["public-phong-tap-list"] });
    },
  });
};

export const useUpdatePhongTap = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: number;
      values: AdminPhongTapFormValues;
    }) => adminPhongTapApi.update(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_PHONG_TAP_KEY });
      queryClient.invalidateQueries({ queryKey: ["public-phong-tap-list"] });
    },
  });
};

export const useUpdatePhongTapTrangThai = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, trangThai }: { id: number; trangThai: boolean }) =>
      adminPhongTapApi.updateTrangThai(id, trangThai),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_PHONG_TAP_KEY });
      queryClient.invalidateQueries({ queryKey: ["public-phong-tap-list"] });
    },
  });
};
