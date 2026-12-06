import React, { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Empty,
  Modal,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { FileTextOutlined, ReloadOutlined } from "@ant-design/icons";
import { useHocVienHoaDonList } from "../../hooks/useThanhToanHoaDon";
import type { HocVienHoaDonResponse } from "../../types/thanhToanHoaDon";

const { Title, Text } = Typography;

const formatVnd = (amount: number): string =>
  `${Number(amount || 0).toLocaleString("vi-VN")} đ`;

const StudentHoaDonPage: React.FC = () => {
  const { data = [], isLoading, isError, refetch } = useHocVienHoaDonList();
  const [selectedInvoice, setSelectedInvoice] =
    useState<HocVienHoaDonResponse | null>(null);

  const columns: ColumnsType<HocVienHoaDonResponse> = [
    {
      title: "Mã HĐ / ĐK",
      key: "ma",
      render: (_, row) => (
        <div>
          <Text strong>{row.maHoaDon ?? "Chưa xuất HĐ"}</Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Nội dung CK: {row.noiDungChuyenKhoan}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Khóa học / Lớp",
      key: "goi",
      render: (_, row) => (
        <div>
          <Text strong>{row.tenLop ?? row.tenKhoaHoc}</Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {row.tenKhoaHoc}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Số tiền",
      dataIndex: "soTien",
      key: "soTien",
      render: (val: number) => (
        <Text strong style={{ color: "#3F6B5C" }}>
          {formatVnd(val)}
        </Text>
      ),
    },
    {
      title: "Phương thức",
      dataIndex: "phuongThucThanhToan",
      key: "phuongThucThanhToan",
      render: (pm: string) => <Tag>{pm}</Tag>,
    },
    {
      title: "Trạng thái",
      dataIndex: "trangThaiThanhToan",
      key: "trangThaiThanhToan",
      render: (st: string) => {
        const color =
          st === "THANH_CONG"
            ? "#3F8F5B"
            : st === "CHO_XAC_NHAN"
              ? "#D89614"
              : "#C8453B";
        return <Tag color={color}>{st}</Tag>;
      },
    },
    {
      title: "Hóa đơn",
      key: "invoice",
      render: (_, row) =>
        row.maHoaDon ? (
          <Button
            size="small"
            icon={<FileTextOutlined />}
            onClick={() => setSelectedInvoice(row)}
          >
            Xem hóa đơn
          </Button>
        ) : (
          <Text type="secondary">—</Text>
        ),
    },
  ];

  return (
    <div style={{ padding: "8px 4px" }}>
      <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
        Lịch Sử Giao Dịch & Hóa Đơn
      </Title>
      <Text style={{ color: "#5E6E69" }}>
        Theo dõi trạng thái thanh toán gói tập và tra cứu hóa đơn điện tử của
        bạn
      </Text>

      <Card
        extra={
          <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
            Làm mới
          </Button>
        }
        style={{ marginTop: 16, borderRadius: 12, borderColor: "#E4E1D8" }}
      >
        {isError ? (
          <Alert
            type="error"
            showIcon
            message="Không tải được lịch sử giao dịch và hóa đơn"
          />
        ) : (
          <Table<HocVienHoaDonResponse>
            rowKey="thanhToanId"
            loading={isLoading}
            columns={columns}
            dataSource={data}
            pagination={{ pageSize: 8 }}
            locale={{
              emptyText: <Empty description="Bạn chưa có giao dịch nào" />,
            }}
          />
        )}
      </Card>

      <Modal
        title={`Hóa Đơn Điện Tử: ${selectedInvoice?.maHoaDon ?? ""}`}
        open={!!selectedInvoice}
        onCancel={() => setSelectedInvoice(null)}
        footer={[
          <Button
            key="close"
            type="primary"
            onClick={() => setSelectedInvoice(null)}
          >
            Đóng
          </Button>,
        ]}
      >
        {selectedInvoice && (
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="Mã hóa đơn">
              <Text strong>{selectedInvoice.maHoaDon}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Khóa học">
              {selectedInvoice.tenKhoaHoc}
            </Descriptions.Item>
            <Descriptions.Item label="Lớp học">
              {selectedInvoice.tenLop ?? "Gói 1-on-1"}
            </Descriptions.Item>
            <Descriptions.Item label="Tổng tiền">
              <Text strong style={{ color: "#3F6B5C" }}>
                {formatVnd(selectedInvoice.soTien)}
              </Text>
            </Descriptions.Item>
            <Descriptions.Item label="Phương thức">
              {selectedInvoice.phuongThucThanhToan}
            </Descriptions.Item>
            <Descriptions.Item label="Mã giao dịch">
              {selectedInvoice.maGiaoDich ?? "—"}
            </Descriptions.Item>
            <Descriptions.Item label="Ngày lập hóa đơn">
              {selectedInvoice.ngayLapHoaDon ?? "—"}
            </Descriptions.Item>
            <Descriptions.Item label="Hạn sử dụng gói">
              {selectedInvoice.ngayHetHanGoi ?? "Không giới hạn"}
            </Descriptions.Item>
            <Descriptions.Item label="Ghi chú">
              {selectedInvoice.ghiChuHoaDon ?? "—"}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default StudentHoaDonPage;
