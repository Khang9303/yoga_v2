import React, { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Row,
  Segmented,
  Select,
  Skeleton,
  Space,
  Typography,
} from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import { useNavigate } from "react-router-dom";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KpiCard } from "../../components/admin/KpiCard";
import { RevenueChart } from "../../components/admin/RevenueChart";
import { FillRateChart } from "../../components/admin/FillRateChart";
import { QuickTable } from "../../components/admin/QuickTable";
import { OperationsSection } from "../../components/admin/OperationsSection";
import { useAdminThongKe8a } from "../../hooks/useAdminThongKe8a";
import type {
  GiaoDichChoXacNhanItemResponse,
  KyThongKePreset,
  NhomBieuDo,
} from "../../types/thongKe";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const getPresetRange = (preset: KyThongKePreset): [Dayjs, Dayjs] => {
  const now = dayjs();
  switch (preset) {
    case "TODAY":
      return [now.startOf("day"), now.endOf("day")];
    case "THIS_WEEK": {
      const dayOfWeek = now.day(); // 0 = CN, 1 = T2...
      const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      const monday = now.subtract(diffToMonday, "day");
      return [monday, now];
    }
    case "THIS_QUARTER": {
      const qStartMonth = Math.floor(now.month() / 3) * 3;
      return [now.month(qStartMonth).startOf("month"), now];
    }
    case "THIS_YEAR":
      return [now.startOf("year"), now];
    case "THIS_MONTH":
    default:
      return [now.startOf("month"), now];
  }
};

const formatVnd = (amount?: number): string => {
  const safe = typeof amount === "number" && !Number.isNaN(amount) ? amount : 0;
  return `${safe.toLocaleString("vi-VN")} ₫`;
};

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  const [preset, setPreset] = useState<KyThongKePreset>("THIS_MONTH");
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>(() =>
    getPresetRange("THIS_MONTH"),
  );
  const [nhom, setNhom] = useState<NhomBieuDo>("ngay");

  const tuNgay = dateRange?.[0]?.format("YYYY-MM-DD");
  const denNgay = dateRange?.[1]?.format("YYYY-MM-DD");

  const {
    tongQuanQuery,
    doanhThuQuery,
    hoiVienMoiQuery,
    lapDayLopQuery,
    choXacNhanQuery,
    vanHanhQuery,
  } = useAdminThongKe8a(tuNgay, denNgay, nhom);

  const handlePresetChange = (nextPreset: KyThongKePreset) => {
    setPreset(nextPreset);
    if (nextPreset !== "CUSTOM") {
      setDateRange(getPresetRange(nextPreset));
      if (nextPreset === "THIS_QUARTER" || nextPreset === "THIS_YEAR") {
        setNhom("thang");
      } else {
        setNhom("ngay");
      }
    }
  };

  const handleRangeChange = (vals: [Dayjs | null, Dayjs | null] | null) => {
    setPreset("CUSTOM");
    setDateRange(vals ?? [null, null]);
  };

  const handleReset = () => {
    setPreset("THIS_MONTH");
    setDateRange(getPresetRange("THIS_MONTH"));
    setNhom("ngay");
  };

  const handleQuickConfirm = (item: GiaoDichChoXacNhanItemResponse) => {
    const query = item.maGiaoDich || item.emailHocVien || "";
    navigate(
      query
        ? `/admin/thanh-toan?keyword=${encodeURIComponent(query)}`
        : "/admin/thanh-toan",
    );
  };

  const tq = tongQuanQuery.data;
  const anyError =
    tongQuanQuery.isError ||
    doanhThuQuery.isError ||
    hoiVienMoiQuery.isError ||
    lapDayLopQuery.isError ||
    choXacNhanQuery.isError ||
    vanHanhQuery.isError;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Hàng tiêu đề */}
      <div>
        <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
          Dashboard Thống Kê Admin (AD.8)
        </Title>
        <Text style={{ color: "#5E6E69" }}>
          Tổng quan doanh thu, hội viên mới, đăng ký lớp, giao dịch chờ xác nhận
          và vận hành
        </Text>
      </div>

      {/* Hàng bộ lọc đầu trang */}
      <Card
        style={{
          borderColor: "#E4E1D8",
          borderRadius: 10,
          background: "#FFFFFF",
        }}
      >
        <Row gutter={[12, 12]} align="middle" justify="space-between">
          <Col xs={24} xl={15}>
            <Space wrap>
              <Text strong style={{ color: "#2B3A36" }}>
                Kỳ thống kê:
              </Text>
              <Select<KyThongKePreset>
                value={preset}
                style={{ width: 175 }}
                onChange={handlePresetChange}
                options={[
                  { value: "TODAY", label: "Hôm nay" },
                  { value: "THIS_WEEK", label: "Tuần này" },
                  { value: "THIS_MONTH", label: "Tháng này" },
                  { value: "THIS_QUARTER", label: "Quý này" },
                  { value: "THIS_YEAR", label: "Năm nay" },
                  { value: "CUSTOM", label: "Khoảng ngày tùy chọn" },
                ]}
              />
              <RangePicker
                format="DD/MM/YYYY"
                value={dateRange}
                onChange={handleRangeChange}
                placeholder={["Từ ngày", "Đến ngày"]}
              />
            </Space>
          </Col>

          <Col xs={24} xl={9}>
            <Space wrap style={{ width: "100%", justifyContent: "flex-end" }}>
              <Text strong style={{ color: "#2B3A36" }}>
                Nhóm biểu đồ:
              </Text>
              <Segmented<NhomBieuDo>
                value={nhom}
                onChange={(val) => setNhom(val)}
                options={[
                  { label: "Ngày", value: "ngay" },
                  { label: "Tháng", value: "thang" },
                  { label: "Quý", value: "quy" },
                ]}
              />
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                Mặc định
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {anyError && (
        <Alert
          type="warning"
          showIcon
          message="Một số dữ liệu thống kê tải chưa thành công. Vui lòng kiểm tra kết nối hoặc quyền Admin."
        />
      )}

      {/* Hàng 5 thẻ KPI */}
      <Row gutter={[14, 14]}>
        <Col xs={24} sm={12} lg={8} xl={4} style={{ flex: "1 1 20%" }}>
          <KpiCard
            title="Doanh thu kỳ"
            value={tongQuanQuery.isLoading ? "..." : formatVnd(tq?.doanhThuKy)}
            growthPercent={tq?.doanhThuTangTruongPhanTram}
            compareLabel={`so với kỳ trước (${formatVnd(tq?.doanhThuKyTruoc)})`}
            subText={tq ? `${tq.tuNgay} → ${tq.denNgay}` : undefined}
            accentColor="#3F6B5C"
          />
        </Col>

        <Col xs={24} sm={12} lg={8} xl={4} style={{ flex: "1 1 20%" }}>
          <KpiCard
            title="Hội viên mới"
            value={tongQuanQuery.isLoading ? "..." : (tq?.hoiVienMoi ?? 0)}
            growthPercent={tq?.hoiVienMoiTangTruongPhanTram}
            compareLabel={`so với kỳ trước (${tq?.hoiVienMoiKyTruoc ?? 0})`}
            subText="Tài khoản học viên tạo mới"
            accentColor="#3A7CA5"
          />
        </Col>

        <Col xs={24} sm={12} lg={8} xl={4} style={{ flex: "1 1 20%" }}>
          <KpiCard
            title="Đăng ký mới"
            value={tongQuanQuery.isLoading ? "..." : (tq?.dangKyMoi ?? 0)}
            growthPercent={tq?.dangKyMoiTangTruongPhanTram}
            compareLabel={`so với kỳ trước (${tq?.dangKyMoiKyTruoc ?? 0})`}
            subText="Đăng ký đã thanh toán / thành công"
            accentColor="#3F8F5B"
          />
        </Col>

        <Col xs={24} sm={12} lg={12} xl={4} style={{ flex: "1 1 20%" }}>
          <KpiCard
            title="Giao dịch chờ xác nhận"
            value={
              tongQuanQuery.isLoading ? "..." : (tq?.giaoDichChoXacNhan ?? 0)
            }
            compareLabel="trạng thái hiện tại tại quầy / CK"
            subText={
              <Text style={{ color: "#3F6B5C", fontWeight: 600, fontSize: 12 }}>
                Bấm để mở trang xác nhận →
              </Text>
            }
            accentColor="#D89614"
            onClick={() => navigate("/admin/thanh-toan?trangThai=CHO_XAC_NHAN")}
          />
        </Col>

        <Col xs={24} sm={24} lg={12} xl={4} style={{ flex: "1 1 20%" }}>
          <KpiCard
            title="Tỷ lệ lấp đầy lớp"
            value={
              tongQuanQuery.isLoading
                ? "..."
                : `${tq?.tyLeLapDayLopPhanTram ?? 0}%`
            }
            compareLabel={`đăng ký hiệu lực: ${tq?.tongDangKyHieuLucLop ?? 0}/${tq?.tongSucChuaLop ?? 0} chỗ`}
            subText="Lớp đang mở hoặc đang diễn ra"
            accentColor="#5B8E7D"
          />
        </Col>
      </Row>

      {/* Biểu đồ doanh thu (rộng) cạnh biểu đồ hội viên mới */}
      <Row gutter={[14, 14]}>
        <Col xs={24} lg={15}>
          <RevenueChart
            data={doanhThuQuery.data ?? []}
            loading={doanhThuQuery.isLoading}
            errorMessage={
              doanhThuQuery.isError ? "Không tải được biểu đồ doanh thu" : null
            }
          />
        </Col>

        <Col xs={24} lg={9}>
          <Card
            title="Hội viên mới theo thời gian"
            style={{
              borderColor: "#E4E1D8",
              borderRadius: 10,
              background: "#FFFFFF",
              height: "100%",
            }}
          >
            {hoiVienMoiQuery.isLoading ? (
              <Skeleton active paragraph={{ rows: 6 }} />
            ) : hoiVienMoiQuery.isError ? (
              <Empty description="Không tải được biểu đồ hội viên mới" />
            ) : !(hoiVienMoiQuery.data ?? []).length ? (
              <Empty description="Chưa có dữ liệu hội viên mới" />
            ) : (
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={hoiVienMoiQuery.data ?? []}
                    margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E1D8" />
                    <XAxis
                      dataKey="mocThoiGian"
                      tick={{ fill: "#5E6E69", fontSize: 12 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "#5E6E69", fontSize: 12 }}
                    />
                    <Tooltip
                      formatter={(val, name) => [
                        `${Number(val ?? 0)} hội viên`,
                        name === "soHoiVienMoi" ? "Kỳ này" : "Kỳ trước",
                      ]}
                    />
                    <Line
                      type="monotone"
                      dataKey="soHoiVienMoi"
                      name="soHoiVienMoi"
                      stroke="#3F6B5C"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: "#3F6B5C" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="soHoiVienMoiKyTruoc"
                      name="soHoiVienMoiKyTruoc"
                      stroke="#D9885B"
                      strokeWidth={1.8}
                      strokeDasharray="4 4"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* Lấp đầy từng lớp cạnh bảng nhanh Giao dịch chờ xác nhận */}
      <Row gutter={[14, 14]}>
        <Col xs={24} lg={12}>
          <FillRateChart
            data={lapDayLopQuery.data ?? []}
            loading={lapDayLopQuery.isLoading}
            errorMessage={
              lapDayLopQuery.isError
                ? "Không tải được tỷ lệ lấp đầy từng lớp"
                : null
            }
          />
        </Col>

        <Col xs={24} lg={12}>
          <QuickTable
            data={choXacNhanQuery.data ?? []}
            loading={choXacNhanQuery.isLoading}
            errorMessage={
              choXacNhanQuery.isError
                ? "Không tải được giao dịch chờ xác nhận"
                : null
            }
            onQuickConfirm={handleQuickConfirm}
          />
        </Col>
      </Row>

      {/* Khối thống kê & cảnh báo vận hành (AD.8b + AD.8c) */}
      <OperationsSection
        data={vanHanhQuery.data}
        loading={vanHanhQuery.isLoading}
        errorMessage={
          vanHanhQuery.isError ? "Không tải được dữ liệu vận hành" : null
        }
      />
    </div>
  );
};

export default DashboardPage;
