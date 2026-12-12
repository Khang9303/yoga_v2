package com.yoga.management.thongke.service;

import com.yoga.management.thongke.dto.DoanhThuKyItemResponse;
import com.yoga.management.thongke.dto.GiaoDichChoXacNhanItemResponse;
import com.yoga.management.thongke.dto.HoiVienMoiKyItemResponse;
import com.yoga.management.thongke.dto.LapDayLopItemResponse;
import com.yoga.management.thongke.dto.TongQuanThongKeResponse;
import com.yoga.management.thongke.dto.VanHanhThongKeResponse;
import java.time.LocalDate;
import java.util.List;

public interface ThongKeService {

    TongQuanThongKeResponse layTongQuan(LocalDate tuNgay, LocalDate denNgay);

    List<DoanhThuKyItemResponse> layDoanhThuTheoKy(
            LocalDate tuNgay, LocalDate denNgay, String nhom);

    List<HoiVienMoiKyItemResponse> layHoiVienMoiTheoKy(
            LocalDate tuNgay, LocalDate denNgay, String nhom);

    List<LapDayLopItemResponse> layLapDayTheoLop();

    List<GiaoDichChoXacNhanItemResponse> layGiaoDichChoXacNhanGanNhat(int limit);

    VanHanhThongKeResponse layVanHanh(LocalDate tuNgay, LocalDate denNgay);
}