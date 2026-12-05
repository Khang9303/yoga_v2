import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminNguoiDungApi,
  type GetAdminNguoiDungParams,
} from "../api/adminNguoiDungApi";
import type {
  AdminCreateNhanSuFormValues,
  AdminUpdateNguoiDungFormValues,
} from "../types/adminNguoiDung";

const ADMIN_NGUOI_DUNG_KEY = ["admin-nguoi-dung"];

export const useAdminNguoiDungList = (params: GetAdminNguoiDungParams) => {
  return useQuery({
    queryKey: [...ADMIN_NGUOI_DUNG_KEY, params],
    queryFn: () => adminNguoiDungApi.getList(params),
  });
};

export const useCreateNhanSu = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdminCreateNhanSuFormValues) =>
      adminNguoiDungApi.createNhanSu(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_NGUOI_DUNG_KEY });
      queryClient.invalidateQueries({ queryKey: ["public-hlv-list"] });
    },
  });
};

export const useUpdateNguoiDung = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: AdminUpdateNguoiDungFormValues;
    }) => adminNguoiDungApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_NGUOI_DUNG_KEY });
      queryClient.invalidateQueries({ queryKey: ["public-hlv-list"] });
    },
  });
};

export const useUpdateKhoaTaiKhoan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, trangThai }: { id: number; trangThai: boolean }) =>
      adminNguoiDungApi.updateKhoa(id, trangThai),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_NGUOI_DUNG_KEY });
      queryClient.invalidateQueries({ queryKey: ["public-hlv-list"] });
    },
  });
};

export const useResetMatKhau = () => {
  return useMutation({
    mutationFn: ({ id, matKhauMoi }: { id: number; matKhauMoi: string }) =>
      adminNguoiDungApi.resetMatKhau(id, matKhauMoi),
  });
};
