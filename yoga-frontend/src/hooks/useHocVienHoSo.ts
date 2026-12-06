import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { hocVienHoSoApi } from "../api/hocVienHoSoApi";
import type {
  DoiMatKhauRequest,
  UpdateHocVienHoSoRequest,
} from "../types/hocVienHoSo";

const HO_SO_QUERY_KEY = ["hoc-vien-me-ho-so"];

export const useHocVienHoSo = () => {
  return useQuery({
    queryKey: HO_SO_QUERY_KEY,
    queryFn: hocVienHoSoApi.getHoSo,
  });
};

export const useUpdateHocVienHoSo = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateHocVienHoSoRequest) =>
      hocVienHoSoApi.updateHoSo(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(HO_SO_QUERY_KEY, updated);
    },
  });
};

export const useDoiMatKhau = () => {
  return useMutation({
    mutationFn: (payload: DoiMatKhauRequest) =>
      hocVienHoSoApi.doiMatKhau(payload),
  });
};
