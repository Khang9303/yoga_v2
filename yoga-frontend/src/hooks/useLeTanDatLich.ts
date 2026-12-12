import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createLeTanDangKyLop,
  createLeTanDatLich1On1,
  fetchGroupCoursesWithClasses,
} from "../api/leTanDatLichApi";
import type {
  LeTanDangKyLopRequest,
  LeTanDatLich1On1Request,
} from "../types/leTanDatLich";

export const useGroupClassesForReception = () =>
  useQuery({
    queryKey: ["le-tan-group-classes"],
    queryFn: fetchGroupCoursesWithClasses,
  });

export const useCreateLeTanDangKyLop = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: LeTanDangKyLopRequest) =>
      createLeTanDangKyLop(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["le-tan-hoc-vien"] });
      queryClient.invalidateQueries({ queryKey: ["le-tan-group-classes"] });
    },
  });
};

export const useCreateLeTanDatLich1On1 = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: LeTanDatLich1On1Request) =>
      createLeTanDatLich1On1(payload),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["le-tan-hoc-vien"] });
      queryClient.invalidateQueries({
        queryKey: ["khung-gio-ranh", vars.hlvId, vars.ngay],
      });
    },
  });
};
