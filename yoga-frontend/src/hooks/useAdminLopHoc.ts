import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminLopHocApi,
  type GetAdminLopHocParams,
} from "../api/adminLopHocApi";
import type {
  AdminCreateLopHocFormValues,
  AdminUpdateLopHocFormValues,
  TrangThaiLopHoc,
} from "../types/adminLopHoc";

const ADMIN_LOP_HOC_KEY = ["admin-lop-hoc"];

export const useAdminLopHocList = (params: GetAdminLopHocParams) => {
  return useQuery({
    queryKey: [...ADMIN_LOP_HOC_KEY, params],
    queryFn: () => adminLopHocApi.getList(params),
  });
};

export const useAdminLopHocDetail = (lopHocId: number | null) => {
  return useQuery({
    queryKey: [...ADMIN_LOP_HOC_KEY, "detail", lopHocId ?? 0],
    queryFn: () => adminLopHocApi.getDetail(lopHocId as number),
    enabled: typeof lopHocId === "number" && lopHocId > 0,
  });
};

export const useCreateLopHoc = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdminCreateLopHocFormValues) =>
      adminLopHocApi.createAndGenerate(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_LOP_HOC_KEY });
    },
  });
};

export const useUpdateTrangThaiLopHoc = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      trangThai,
    }: {
      id: number;
      trangThai: TrangThaiLopHoc;
    }) => adminLopHocApi.updateStatus(id, trangThai),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_LOP_HOC_KEY });
    },
  });
};

export const useUpdateLopHoc = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: AdminUpdateLopHocFormValues;
    }) => adminLopHocApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_LOP_HOC_KEY });
    },
  });
};
