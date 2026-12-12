import React, { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Progress,
  Row,
  Statistic,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { ReloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import { useAdminDashboard } from "../../hooks/useAdminDashboard";
import type {
  DoanhThuNgayItem,
  TyLeLapDayPhongItem,
} from "../../types/adminDashboard";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const formatVnd = (amount?: number): string => {
  const safe = typeof amount === "number" && !Number.isNaN(amount) ? amount : 0;
  return `${safe.toLocaleString("vi-VN")} ₫`;
};

const AdminDashboardPage: React.FC = () => {
  const [dateRange, setDateRange] = useState<
    [Dayjs | null, Dayjs | null] | null
  >(() => [dayjs().startOf("month"), dayjs()]);

  const filterParams = {
    tuNgay: dateRange?.[0]?.format("YYYY-MM-DD"),
    denNgay: dateRange?.[1]?.format("YYYY-MM-DD"),
  };

  const { data, isLoading, isError, error } = useAdminDashboard(filterParams);

  const handleResetRange = () => {
    setDateRange([dayjs().startOf("month"), dayjs()]);
  };

  const doanhThuColumns: ColumnsType<DoanhThuNgayItem> = [
    {
      title: "Ngày",
      dataIndex: "ngay",
      key: "ngay",
      render: (val: string) => {
        const d = dayjs(val, "YYYY-MM-DD");
        return d.isValid() ? d.format("DD/MM/YYYY") : val;
      },
    },
    {
      title: "Số hóa đơn",
      dataIndex: "soHoaDon",
      key: "soHoaDon",
      align: "right",
      render: (count: number) => <Tag>{count ?? 0}</Tag>,
    },
    {
      title: "Doanh thu",
      dataIndex: "doanhThu",
      key: "doanhThu",
      align: "right",
      render: (val: number) => <strong>{formatVnd(val)}</strong>,
    },
  ];

  const phongColumns: ColumnsType<TyLeLapDayPhongItem> = [
    {
      title: "Phòng tập",
      dataIndex: "tenPhong",
      key: "tenPhong",
      render: (name: string, row) => (
        <div>
          <strong>{name}</strong>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Sức chứa: {row.sucChua} chỗ/buổi
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Số buổi",
      dataIndex: "soBuoiHoc",
      key: "soBuoiHoc",
      align: "center",
    },
    {
      title: "Chỗ thực tế / Tối đa",
      key: "seats",
      align: "center",
      render: (_, row) =>
        `${row.tongChoThucTe ?? 0} / ${row.tongSucChuaToiDa ?? 0}`,
    },
    {
      title: "Tỷ lệ lấp đầy",
      dataIndex: "tyLeLapDayPhanTram",
      key: "tyLeLapDayPhanTram",
      width: 190,
      render: (pct: number) => {
        const safePct =
          typeof pct === "number" && !Number.isNaN(pct)
            ? Math.min(100, Math.max(0, pct))
            : 0;
        const strokeColor =
          safePct >= 75 ? "#3F8F5B" : safePct >= 40 ? "#3A7CA5" : "#D9885B";
        return (
          <Progress
            percent={safePct}
            size="small"
            strokeColor={strokeColor}
            format={(p) => `${p ?? 0}%`}
          />
        );
      },
    },
  ];

  const errorMessage =
    (error as { response?: { data?: { message?: string } } })?.response?.data
      ?.message || "Không thể tải dữ liệu thống kê Dashboard";

  return (
    <div style={{ padding: "16px 20px" }}>
      <Row
        justify="space-between"
        align="middle"
        gutter={[12, 12]}
        style={{ marginBottom: 16 }}
      >
        <Col xs={24} md={14}>
          <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
            Dashboard Thống Kê Admin
          </Title>
          <Text style={{ color: "#5E6E69" }}>
            Theo dõi doanh thu, hội viên mới và mức độ lấp đầy phòng tập theo
            khoảng thời gian
          </Text>
        </Col>
        <Col xs={24} md={10}>
          <Row gutter={[8, 8]} justify="end">
            <Col xs={24} sm={16}>
              <RangePicker
                style={{ width: "100%" }}
                format="DD/MM/YYYY"
                placeholder={["Từ ngày", "Đến ngày"]}
                value={dateRange}
                onChange={(vals) => setDateRange(vals)}
              />
            </Col>
            <Col xs={24} sm={8}>
              <Button
                block
                icon={<ReloadOutlined />}
                onClick={handleResetRange}
              >
                Tháng này
              </Button>
            </Col>
          </Row>
        </Col>
      </Row>

      {isError && (
        <Alert
          type="error"
          showIcon
          message={errorMessage}
          style={{ marginBottom: 16 }}
        />
      )}

      {isLoading ? (
        <Card loading style={{ borderRadius: 12 }} />
      ) : !data ? (
        <Empty description="Chưa có dữ liệu thống kê" />
      ) : (
        <>
          <Row gutter={[14, 14]} style={{ marginBottom: 16 }}>
            <Col xs={24} sm={12} lg={8}>
              <Card
                style={{
                  borderColor: "#E4E1D8",
                  borderRadius: 12,
                  background: "#FFFFFF",
                }}
              >
                <Statistic
                  title="Tổng doanh thu"
                  value={formatVnd(data.tongDoanhThu)}
                  valueStyle={{ color: "#2B3A36", fontSize: 22 }}
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Số hóa đơn: <strong>{data.soHoaDon}</strong> · Kỳ:{" "}
                  {data.tuNgay} → {data.denNgay}
                </Text>
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={8}>
              <Card
                style={{
                  borderColor: "#E4E1D8",
                  borderRadius: 12,
                  background: "#FFFFFF",
                }}
              >
                <Statistic
                  title="Hội viên mới trong kỳ"
                  value={data.soHoiVienMoi}
                  valueStyle={{ color: "#3A7CA5", fontSize: 22 }}
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Hội viên hoạt động:{" "}
                  <strong>{data.tongHoiVienHoatDong}</strong> · Đăng ký thành
                  công: <strong>{data.soDangKyThanhCong}</strong>
                </Text>
              </Card>
            </Col>

            <Col xs={24} sm={24} lg={8}>
              <Card
                style={{
                  borderColor: "#E4E1D8",
                  borderRadius: 12,
                  background: "#FFFFFF",
                }}
              >
                <Statistic
                  title="Tỷ lệ lấp đầy phòng trung bình"
                  value={data.tyLeLapDayTrungBinhPhanTram}
                  suffix="%"
                  valueStyle={{ color: "#3F8F5B", fontSize: 22 }}
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Tổng buổi học trong kỳ:{" "}
                  <strong>{data.tongBuoiHocTrongKy}</strong> (không tính buổi
                  hủy)
                </Text>
              </Card>
            </Col>
          </Row>

          <Row gutter={[14, 14]}>
            <Col xs={24} lg={10}>
              <Card
                title="Doanh thu theo ngày"
                style={{
                  borderColor: "#E4E1D8",
                  borderRadius: 12,
                  background: "#FFFFFF",
                }}
              >
                <Table<DoanhThuNgayItem>
                  rowKey="ngay"
                  size="small"
                  pagination={{ pageSize: 7 }}
                  columns={doanhThuColumns}
                  dataSource={data.doanhThuTheoNgay ?? []}
                  locale={{
                    emptyText: "Chưa có hóa đơn trong khoảng ngày này",
                  }}
                />
              </Card>
            </Col>

            <Col xs={24} lg={14}>
              <Card
                title="Tỷ lệ lấp đầy theo phòng tập"
                style={{
                  borderColor: "#E4E1D8",
                  borderRadius: 12,
                  background: "#FFFFFF",
                }}
              >
                <Table<TyLeLapDayPhongItem>
                  rowKey="phongId"
                  size="small"
                  pagination={{ pageSize: 7 }}
                  columns={phongColumns}
                  dataSource={data.lapDayTheoPhong ?? []}
                  locale={{ emptyText: "Chưa có dữ liệu phòng tập" }}
                />
              </Card>
            </Col>
          </Row>
        </>
      )}
    </div>
  );
};

export default AdminDashboardPage;
