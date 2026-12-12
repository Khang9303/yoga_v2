package com.yoga.management.thongke.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VanHanhThongKeResponse {
    private LocalDate tuNgay;
    private LocalDate denNgay;

    // AD.8b: Buổi học & tỷ lệ hủy buổi
    private Long tongBuoiHoc;
    private Long soBuoiHuy;
    private Double tyLeHuyBuoiPhanTram;

    // AD.8c: Cảnh báo email thất bại
    private Long soEmailThatBai;
    private List<EmailLoiItem> danhSachEmailThatBai;

    // AD.8b: Cơ cấu phương thức thanh toán & khóa học
    private List<PhuongThucThanhToanItem> theoPhuongThucThanhToan;
    private List<DoanhThuKhoaHocItem> theoKhoaHoc;
    private List<LopNoiBatItem> lopNoiBat;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PhuongThucThanhToanItem {
        private String phuongThucThanhToan;
        private Long soGiaoDich;
        private BigDecimal tongTien;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DoanhThuKhoaHocItem {
        private Integer khoaHocId;
        private String tenKhoaHoc;
        private Long soLuotDangKy;
        private BigDecimal doanhThu;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LopNoiBatItem {
        private Integer lopHocId;
        private String tenLop;
        private String tenKhoaHoc;
        private String trangThai;
        private Long soHocVienHieuLuc;
        private Integer soHocVienToiDa;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EmailLoiItem {
        private Integer thongBaoId;
        private String emailNhan;
        private String loaiThongBao;
        private String tieuDe;
        private String loiGui;
        private LocalDateTime ngayTao;
    }
}