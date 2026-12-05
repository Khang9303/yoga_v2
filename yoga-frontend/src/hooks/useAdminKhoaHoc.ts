import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminKhoaHocApi,
  type GetAdminKhoaHocParams,
} from "../api/adminKhoaHocApi";
import type { AdminKhoaHocFormValues } from "../types/adminKhoaHoc";

const ADMIN_KHOA_HOC_KEY = ["admin-khoa-hoc"];

export const useAdminKhoaHocList = (params: GetAdminKhoaHocParams) => {
  return useQuery({
    queryKey: [...ADMIN_KHOA_HOC_KEY, params],
    queryFn: () => adminKhoaHocApi.getList(params),
  });
};

export const useCreateKhoaHoc = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: AdminKhoaHocFormValues) =>
      adminKhoaHocApi.create(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_KHOA_HOC_KEY });
      queryClient.invalidateQueries({ queryKey: ["public-khoa-hoc"] });
    },
  });
};

export const useUpdateKhoaHoc = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: number;
      values: AdminKhoaHocFormValues;
    }) => adminKhoaHocApi.update(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_KHOA_HOC_KEY });
      queryClient.invalidateQueries({ queryKey: ["public-khoa-hoc"] });
    },
  });
};

export const useUpdateKhoaHocTrangThai = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, trangThai }: { id: number; trangThai: boolean }) =>
      adminKhoaHocApi.updateTrangThai(id, trangThai),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_KHOA_HOC_KEY });
      queryClient.invalidateQueries({ queryKey: ["public-khoa-hoc"] });
    },
  });
};
