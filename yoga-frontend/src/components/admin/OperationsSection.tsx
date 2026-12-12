import React from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Row,
  Skeleton,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { MailOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KpiCard } from "./KpiCard";
import type {
  LopNoiBatItem,
  VanHanhThongKeResponse,
} from "../../types/thongKe";

const { Text } = Typography;

const PIE_COLORS = ["#3F6B5C", "#5B8E7D", "#3A7CA5", "#D9885B", "#D89614"];

interface OperationsSectionProps {
  data?: VanHanhThongKeResponse;
  loading: boolean;
  errorMessage?: string | null;
}

const formatVnd = (val: number): string =>
  `${(val ?? 0).toLocaleString("vi-VN")} ₫`;

export const OperationsSection: React.FC<OperationsSectionProps> = ({
  data,
  loading,
  errorMessage,
}) => {
  const navigate = useNavigate();

  const lopColumns: ColumnsType<LopNoiBatItem> = [
    {
      title: "Lớp học",
      dataIndex: "tenLop",
      key: "tenLop",
      render: (name: string, row) => (
        <div>
          <strong>{name}</strong>
          <div>
            <Text style={{ color: "#5E6E69", fontSize: 12 }}>
              {row.tenKhoaHoc}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "trangThai",
      key: "trangThai",
      render: (st: string) => <Tag color="processing">{st}</Tag>,
    },
    {
      title: "Sĩ số hiệu lực",
      key: "siso",
      align: "right",
      render: (_, row) => (
        <strong>
          {row.soHocVienHieuLuc}/{row.soHocVienToiDa}
        </strong>
      ),
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Khung cảnh báo email thất bại (AD.8c) */}
      {!loading && (data?.soEmailThatBai ?? 0) > 0 && (
        <Alert
          type="error"
          showIcon
          icon={<MailOutlined />}
          message={`Có ${data?.soEmailThatBai} thông báo email gửi thất bại cần kiểm tra`}
          description={
            data?.danhSachEmailThatBai?.length ? (
              <div>
                {data.danhSachEmailThatBai.map((item) => (
                  <div key={item.thongBaoId} style={{ fontSize: 12 }}>
                    • <strong>{item.emailNhan}</strong> ({item.loaiThongBao}):{" "}
                    {item.loiGui || item.tieuDe}
                  </div>
                ))}
              </div>
            ) : undefined
          }
          action={
            <Button
              size="small"
              danger
              onClick={() => navigate("/admin/email")}
            >
              Xem nhật ký email
            </Button>
          }
        />
      )}

      {/* 2 thẻ KPI buổi học & tỷ lệ hủy (AD.8b) */}
      <Row gutter={[14, 14]}>
        <Col xs={24} md={12}>
          <KpiCard
            title="Tổng buổi học trong kỳ"
            value={loading ? "..." : (data?.tongBuoiHoc ?? 0)}
            compareLabel={`Khoảng ngày ${data?.tuNgay ?? ""} → ${data?.denNgay ?? ""}`}
            subText="Bao gồm lớp nhóm và ca 1-on-1"
            accentColor="#3A7CA5"
          />
        </Col>
        <Col xs={24} md={12}>
          <KpiCard
            title="Tỷ lệ hủy buổi"
            value={loading ? "..." : `${data?.tyLeHuyBuoiPhanTram ?? 0}%`}
            compareLabel={`${data?.soBuoiHuy ?? 0}/${data?.tongBuoiHoc ?? 0} buổi trạng thái HUY`}
            subText="Theo dõi biến động lịch dạy/học trong kỳ"
            accentColor={
              (data?.tyLeHuyBuoiPhanTram ?? 0) >= 15 ? "#C8453B" : "#3F6B5C"
            }
          />
        </Col>
      </Row>

      {/* Biểu đồ phương thức thanh toán & doanh thu theo khóa học */}
      <Row gutter={[14, 14]}>
        <Col xs={24} lg={10}>
          <Card
            title="Cơ cấu theo phương thức thanh toán"
            style={{
              borderColor: "#E4E1D8",
              borderRadius: 10,
              background: "#FFFFFF",
              height: "100%",
            }}
          >
            {loading ? (
              <Skeleton active paragraph={{ rows: 5 }} />
            ) : errorMessage ? (
              <Empty description={errorMessage} />
            ) : !(data?.theoPhuongThucThanhToan ?? []).length ? (
              <Empty description="Chưa có giao dịch thành công trong kỳ" />
            ) : (
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data?.theoPhuongThucThanhToan ?? []}
                      dataKey="tongTien"
                      nameKey="phuongThucThanhToan"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      label={(entry) => {
                        const raw = entry as unknown as {
                          phuongThucThanhToan?: string;
                          name?: string;
                        };
                        return raw.phuongThucThanhToan || raw.name || "";
                      }}
                    >
                      {(data?.theoPhuongThucThanhToan ?? []).map(
                        (entry, idx) => (
                          <Cell
                            key={entry.phuongThucThanhToan}
                            fill={PIE_COLORS[idx % PIE_COLORS.length]}
                          />
                        ),
                      )}
                    </Pie>
                    <Tooltip
                      formatter={(val) => [
                        formatVnd(Number(val ?? 0)),
                        "Tổng tiền",
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={14}>
          <Card
            title="Doanh thu theo khóa học"
            style={{
              borderColor: "#E4E1D8",
              borderRadius: 10,
              background: "#FFFFFF",
              height: "100%",
            }}
          >
            {loading ? (
              <Skeleton active paragraph={{ rows: 5 }} />
            ) : errorMessage ? (
              <Empty description={errorMessage} />
            ) : !(data?.theoKhoaHoc ?? []).length ? (
              <Empty description="Chưa có doanh thu khóa học trong kỳ" />
            ) : (
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data?.theoKhoaHoc ?? []}
                    margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E1D8" />
                    <XAxis
                      dataKey="tenKhoaHoc"
                      tick={{ fill: "#5E6E69", fontSize: 12 }}
                    />
                    <YAxis tick={{ fill: "#5E6E69", fontSize: 12 }} />
                    <Tooltip
                      formatter={(val) => [
                        formatVnd(Number(val ?? 0)),
                        "Doanh thu",
                      ]}
                    />
                    <Bar
                      dataKey="doanhThu"
                      fill="#5B8E7D"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={36}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* Bảng lớp nổi bật */}
      <Card
        title="Top lớp học theo sĩ số hiệu lực"
        style={{
          borderColor: "#E4E1D8",
          borderRadius: 10,
          background: "#FFFFFF",
        }}
      >
        <Table<LopNoiBatItem>
          rowKey="lopHocId"
          size="small"
          loading={loading}
          pagination={false}
          columns={lopColumns}
          dataSource={data?.lopNoiBat ?? []}
          locale={{ emptyText: "Chưa có dữ liệu lớp học" }}
        />
      </Card>
    </div>
  );
};
