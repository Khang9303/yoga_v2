import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { hocVienDanhGiaApi } from "../api/hocVienDanhGiaApi";
import type { CreateHocVienDanhGiaPayload } from "../types/hocVienDanhGia";

export const useHocVienDanhGia = () =>
  useQuery({
    queryKey: ["hoc-vien", "danh-gia"],
    queryFn: hocVienDanhGiaApi.getMyReviews,
  });

export const useHocVienBuoiHocDuDieuKienDanhGia = () =>
  useQuery({
    queryKey: ["hoc-vien", "danh-gia", "buoi-hoc-du-dieu-kien"],
    queryFn: hocVienDanhGiaApi.getEligibleSessions,
  });

export const useHocVienKhoaHocDuDieuKienDanhGia = () =>
  useQuery({
    queryKey: ["hoc-vien", "danh-gia", "khoa-hoc-du-dieu-kien"],
    queryFn: hocVienDanhGiaApi.getEligibleCourses,
  });

export const useCreateHocVienDanhGia = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateHocVienDanhGiaPayload) =>
      hocVienDanhGiaApi.createReview(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hoc-vien", "danh-gia"] });
    },
  });
};
