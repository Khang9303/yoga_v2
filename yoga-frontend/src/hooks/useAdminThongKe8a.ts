import { useQuery } from "@tanstack/react-query";
import { adminThongKeApi } from "../api/adminThongKeApi";
import type { NhomBieuDo } from "../types/thongKe";

export const useAdminThongKe8a = (
  tuNgay?: string,
  denNgay?: string,
  nhom: NhomBieuDo = "ngay",
) => {
  const tongQuanQuery = useQuery({
    queryKey: ["admin-thong-ke-8a", "tong-quan", tuNgay, denNgay],
    queryFn: () => adminThongKeApi.getTongQuan({ tuNgay, denNgay }),
  });

  const doanhThuQuery = useQuery({
    queryKey: ["admin-thong-ke-8a", "doanh-thu", tuNgay, denNgay, nhom],
    queryFn: () => adminThongKeApi.getDoanhThu({ tuNgay, denNgay, nhom }),
  });

  const hoiVienMoiQuery = useQuery({
    queryKey: ["admin-thong-ke-8a", "hoi-vien-moi", tuNgay, denNgay, nhom],
    queryFn: () => adminThongKeApi.getHoiVienMoi({ tuNgay, denNgay, nhom }),
  });

  const lapDayLopQuery = useQuery({
    queryKey: ["admin-thong-ke-8a", "lap-day-lop"],
    queryFn: () => adminThongKeApi.getLapDayLop(),
  });

  const choXacNhanQuery = useQuery({
    queryKey: ["admin-thong-ke-8a", "cho-xac-nhan", 5],
    queryFn: () => adminThongKeApi.getGiaoDichChoXacNhan(5),
  });

  const vanHanhQuery = useQuery({
    queryKey: ["admin-thong-ke-8bc", "van-hanh", tuNgay, denNgay],
    queryFn: () => adminThongKeApi.getVanHanh({ tuNgay, denNgay }),
  });

  return {
    tongQuanQuery,
    doanhThuQuery,
    hoiVienMoiQuery,
    lapDayLopQuery,
    choXacNhanQuery,
    vanHanhQuery,
  };
};
