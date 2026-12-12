import axiosClient from "./axiosClient";
import type {
  LeTanDangKyLopRequest,
  LeTanDatLich1On1Request,
  PublicCourseDetailItem,
} from "../types/leTanDatLich";
import type { DangKyLopResponse } from "../types/hocVienDangKy";
import type { DatLich1On1Response } from "../types/datLich1On1";

export const fetchGroupCoursesWithClasses = async (): Promise<
  PublicCourseDetailItem[]
> => {
  const res = await axiosClient.get("/api/public/khoa-hoc", {
    params: { loai: "NHOM", page: 0, size: 50 },
  });
  const list: PublicCourseDetailItem[] = Array.isArray(res.data)
    ? res.data
    : (res.data?.content ?? []);

  const detailed = await Promise.all(
    list.map(async (item) => {
      const courseId = item.khoaHocId ?? item.id;
      if (!courseId) return item;
      try {
        const detailRes = await axiosClient.get(
          `/api/public/khoa-hoc/${courseId}`,
        );
        return { ...item, ...detailRes.data };
      } catch {
        return item;
      }
    }),
  );

  return detailed;
};

export const createLeTanDangKyLop = async (
  payload: LeTanDangKyLopRequest,
): Promise<DangKyLopResponse> => {
  const res = await axiosClient.post("/api/le-tan/dang-ky-lop", payload);
  return res.data;
};

export const createLeTanDatLich1On1 = async (
  payload: LeTanDatLich1On1Request,
): Promise<DatLich1On1Response> => {
  const res = await axiosClient.post("/api/le-tan/dat-lich-1on1", payload);
  return res.data;
};
