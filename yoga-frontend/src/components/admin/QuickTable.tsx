import React from "react";
import { Button, Card, Empty, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { CheckCircleOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import type { GiaoDichChoXacNhanItemResponse } from "../../types/thongKe";

const { Text } = Typography;

interface QuickTableProps {
  data: GiaoDichChoXacNhanItemResponse[];
  loading: boolean;
  errorMessage?: string | null;
  onQuickConfirm: (item: GiaoDichChoXacNhanItemResponse) => void;
}

export const QuickTable: React.FC<QuickTableProps> = ({
  data,
  loading,
  errorMessage,
  onQuickConfirm,
}) => {
  const columns: ColumnsType<GiaoDichChoXacNhanItemResponse> = [
    {
      title: "Học viên",
      dataIndex: "tenHocVien",
      key: "tenHocVien",
      render: (name: string, row) => (
        <div>
          <strong>{name}</strong>
          <div>
            <Text style={{ color: "#5E6E69", fontSize: 12 }}>
              {row.tenKhoaHoc} · {row.tenLop}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Số tiền",
      dataIndex: "soTien",
      key: "soTien",
      align: "right",
      render: (val: number) => (
        <strong>{(val ?? 0).toLocaleString("vi-VN")} ₫</strong>
      ),
    },
    {
      title: "Phương thức",
      dataIndex: "phuongThucThanhToan",
      key: "phuongThucThanhToan",
      render: (pt: string) => <Tag color="warning">{pt}</Tag>,
    },
    {
      title: "Thời gian",
      dataIndex: "ngayThanhToan",
      key: "ngayThanhToan",
      render: (dt: string) => (dt ? dayjs(dt).format("DD/MM HH:mm") : "—"),
    },
    {
      title: "Thao tác",
      key: "action",
      align: "right",
      render: (_, row) => (
        <Button
          type="primary"
          size="small"
          icon={<CheckCircleOutlined />}
          onClick={() => onQuickConfirm(row)}
        >
          Xác nhận ngay
        </Button>
      ),
    },
  ];

  return (
    <Card
      title="Giao dịch chờ xác nhận (5 dòng mới nhất)"
      style={{
        borderColor: "#E4E1D8",
        borderRadius: 10,
        background: "#FFFFFF",
        height: "100%",
      }}
    >
      {errorMessage ? (
        <Empty description={errorMessage} />
      ) : (
        <Table<GiaoDichChoXacNhanItemResponse>
          rowKey="thanhToanId"
          size="small"
          loading={loading}
          pagination={false}
          columns={columns}
          dataSource={data}
          locale={{ emptyText: "Không có giao dịch chờ xác nhận" }}
        />
      )}
    </Card>
  );
};
