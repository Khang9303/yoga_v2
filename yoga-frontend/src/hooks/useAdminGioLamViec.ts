import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminGioLamViecApi } from "../api/adminGioLamViecApi";
import type { AdminGioLamViecFormValues } from "../types/adminGioLamViec";

const buildKey = (hlvId: number | null | undefined) => [
  "admin-hlv-gio-lam-viec",
  hlvId ?? 0,
];

export const useAdminGioLamViecList = (hlvId: number | null | undefined) => {
  return useQuery({
    queryKey: buildKey(hlvId),
    queryFn: () => adminGioLamViecApi.getList(hlvId as number),
    enabled: typeof hlvId === "number" && hlvId > 0,
  });
};

export const useCreateGioLamViec = (hlvId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdminGioLamViecFormValues) =>
      adminGioLamViecApi.create(hlvId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: buildKey(hlvId) });
    },
  });
};

export const useUpdateGioLamViec = (hlvId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      ranhId,
      payload,
    }: {
      ranhId: number;
      payload: AdminGioLamViecFormValues;
    }) => adminGioLamViecApi.update(hlvId, ranhId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: buildKey(hlvId) });
    },
  });
};

export const useUpdateGioLamViecTrangThai = (hlvId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      ranhId,
      trangThai,
    }: {
      ranhId: number;
      trangThai: boolean;
    }) => adminGioLamViecApi.updateTrangThai(hlvId, ranhId, trangThai),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: buildKey(hlvId) });
    },
  });
};

export const useDeleteGioLamViec = (hlvId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ranhId: number) => adminGioLamViecApi.remove(hlvId, ranhId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: buildKey(hlvId) });
    },
  });
};
