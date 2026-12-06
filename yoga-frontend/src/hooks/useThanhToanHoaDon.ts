import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { thanhToanHoaDonApi } from "../api/thanhToanHoaDonApi";
import type {
  TuChoiThanhToanRequest,
  XacNhanThanhToanRequest,
} from "../types/thanhToanHoaDon";

const STAFF_TT_KEY = ["staff-thanh-toan"];

export const useStaffThanhToanList = (trangThai?: string, keyword?: string) => {
  return useQuery({
    queryKey: [...STAFF_TT_KEY, trangThai ?? "ALL", keyword ?? ""],
    queryFn: () =>
      thanhToanHoaDonApi.getStaffDanhSach({
        trangThai: trangThai || undefined,
        keyword: keyword || undefined,
      }),
  });
};

export const useXacNhanThanhToan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload?: XacNhanThanhToanRequest;
    }) => thanhToanHoaDonApi.xacNhanThanhToan(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STAFF_TT_KEY });
    },
  });
};

export const useTuChoiThanhToan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload?: TuChoiThanhToanRequest;
    }) => thanhToanHoaDonApi.tuChoiThanhToan(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STAFF_TT_KEY });
    },
  });
};

export const useHocVienHoaDonList = () => {
  return useQuery({
    queryKey: ["hoc-vien-hoa-don"],
    queryFn: thanhToanHoaDonApi.getHocVienHoaDon,
  });
};
