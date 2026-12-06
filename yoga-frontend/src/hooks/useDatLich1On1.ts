import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cancelDatLich1On1,
  createDatLich1On1,
  fetch1On1Courses,
  fetchKhungGioRanh,
  fetchPublicHlvList,
  rescheduleDatLich1On1,
} from "../api/datLich1On1Api";
import type {
  DatLich1On1Request,
  DoiLich1On1Request,
} from "../types/datLich1On1";

export const useHlvOptions = () =>
  useQuery({
    queryKey: ["public-hlv-1on1"],
    queryFn: fetchPublicHlvList,
  });

export const use1On1Courses = () =>
  useQuery({
    queryKey: ["public-khoa-hoc-1on1"],
    queryFn: fetch1On1Courses,
  });

export const useKhungGioRanh = (
  hlvId: number | null,
  ngay: string | null,
  doDaiPhut = 60,
) =>
  useQuery({
    queryKey: ["khung-gio-ranh", hlvId, ngay, doDaiPhut],
    queryFn: () =>
      fetchKhungGioRanh(hlvId as number, ngay as string, doDaiPhut),
    enabled: Boolean(hlvId && ngay),
  });

export const useCreateDatLich1On1 = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: DatLich1On1Request) => createDatLich1On1(payload),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({
        queryKey: ["khung-gio-ranh", vars.hlvId, vars.ngay],
      });
      queryClient.invalidateQueries({ queryKey: ["hoc-vien-lich"] });
      queryClient.invalidateQueries({ queryKey: ["hoc-vien-goi-tap"] });
    },
  });
};

export const useCancelDatLich1On1 = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (datLichId: number) => cancelDatLich1On1(datLichId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hoc-vien-lich"] });
      queryClient.invalidateQueries({ queryKey: ["khung-gio-ranh"] });
    },
  });
};

export const useRescheduleDatLich1On1 = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      datLichId,
      payload,
    }: {
      datLichId: number;
      payload: DoiLich1On1Request;
    }) => rescheduleDatLich1On1(datLichId, payload),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["hoc-vien-lich"] });
      queryClient.invalidateQueries({
        queryKey: ["khung-gio-ranh", vars.payload.hlvId, vars.payload.ngay],
      });
    },
  });
};
