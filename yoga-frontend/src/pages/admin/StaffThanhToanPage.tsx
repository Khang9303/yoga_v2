import React, { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Empty,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  useStaffThanhToanList,
  useTuChoiThanhToan,
  useXacNhanThanhToan,
} from "../../hooks/useThanhToanHoaDon";
import type { StaffThanhToanResponse } from "../../types/thanhToanHoaDon";

const { Title, Text } = Typography;

const formatVnd = (amount: number): string =>
  `${Number(amount || 0).toLocaleString("vi-VN")} đ`;

const StaffThanhToanPage: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<string>("CHO_XAC_NHAN");
  const [keyword, setKeyword] = useState<string>("");
  const [approveTarget, setApproveTarget] =
    useState<StaffThanhToanResponse | null>(null);
  const [approveForm] = Form.useForm<{
    maGiaoDich?: string;
    ghiChuHoaDon?: string;
  }>();

  const {
    data = [],
    isLoading,
    isError,
    refetch,
  } = useStaffThanhToanList(statusFilter, keyword);
  const approveMutation = useXacNhanThanhToan();
  const rejectMutation = useTuChoiThanhToan();

  const openApproveModal = (record: StaffThanhToanResponse) => {
    setApproveTarget(record);
    approveForm.setFieldsValue({
      maGiaoDich: record.maGiaoDich ?? "",
      ghiChuHoaDon: `Xác nhận thanh toán #DK${record.dangKyId}`,
    });
  };

  const handleConfirmApprove = async () => {
    if (!approveTarget) return;
    try {
      const values = await approveForm.validateFields();
      const updated = await approveMutation.mutateAsync({
        id: approveTarget.thanhToanId,
        payload: {
          maGiaoDich: values.maGiaoDich?.trim() || undefined,
          ghiChuHoaDon: values.ghiChuHoaDon?.trim() || undefined,
        },
      });
      message.success(
        `Đã xác nhận thanh toán & xuất hóa đơn ${updated.maHoaDon ?? ""}`,
      );
      setApproveTarget(null);
    } catch (err: unknown) {
      const msg =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: unknown } } }).response
          ?.data?.message === "string"
          ? (err as { response: { data: { message: string } } }).response.data
              .message
          : "Không thể xác nhận thanh toán";
      message.error(msg);
    }
  };

  const handleReject = (record: StaffThanhToanResponse) => {
    Modal.confirm({
      title: `Từ chối giao dịch #TT${record.thanhToanId}?`,
      content: `Giao dịch của ${record.tenHocVien} (${record.noiDungChuyenKhoan}) sẽ chuyển sang THAT_BAI.`,
      okText: "Từ chối",
      okButtonProps: { danger: true },
      cancelText: "Hủy",
      onOk: async () => {
        try {
          await rejectMutation.mutateAsync({ id: record.thanhToanId });
          message.success("Đã từ chối giao dịch");
        } catch (err: unknown) {
          const msg =
            typeof err === "object" &&
            err !== null &&
            "response" in err &&
            typeof (err as { response?: { data?: { message?: unknown } } })
              .response?.data?.message === "string"
              ? (err as { response: { data: { message: string } } }).response
                  .data.message
              : "Không thể từ chối giao dịch";
          message.error(msg);
        }
      },
    });
  };

  const columns: ColumnsType<StaffThanhToanResponse> = [
    {
      title: "Mã GD / ĐK",
      key: "id",
      render: (_, row) => (
        <div>
          <Text strong>#TT{row.thanhToanId}</Text>
          <div>
            <Text code>{row.noiDungChuyenKhoan}</Text>
          </div>
        </div>
      ),
    },
    {
      title: "Học viên",
      key: "hocVien",
      render: (_, row) => (
        <div>
          <Text strong>{row.tenHocVien}</Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {row.emailHocVien}
              {row.soDienThoai ? ` • ${row.soDienThoai}` : ""}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Gói / Lớp đăng ký",
      key: "goi",
      render: (_, row) => (
        <div>
          <div>{row.tenLop ?? row.tenKhoaHoc}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {row.tenKhoaHoc}
          </Text>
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
      title: "Trạng thái",
      dataIndex: "trangThai",
      key: "trangThai",
      render: (st: string, row) => {
        const color =
          st === "THANH_CONG"
            ? "#3F8F5B"
            : st === "CHO_XAC_NHAN"
              ? "#D89614"
              : "#C8453B";
        return (
          <div>
            <Tag color={color}>{st}</Tag>
            {row.maHoaDon && (
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  HĐ: {row.maHoaDon}
                </Text>
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: "Thao tác",
      key: "actions",
      render: (_, row) =>
        row.trangThai === "CHO_XAC_NHAN" ? (
          <Space>
            <Button
              type="primary"
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => openApproveModal(row)}
            >
              Xác nhận
            </Button>
            <Button
              danger
              size="small"
              icon={<CloseCircleOutlined />}
              onClick={() => handleReject(row)}
            >
              Từ chối
            </Button>
          </Space>
        ) : (
          <Text type="secondary" style={{ fontSize: 12 }}>
            {row.tenNguoiXacNhan ? `Duyệt bởi ${row.tenNguoiXacNhan}` : "—"}
          </Text>
        ),
    },
  ];

  return (
    <div style={{ padding: "8px 4px" }}>
      <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
        Xác Nhận Thanh Toán & Quản Lý Hóa Đơn
      </Title>
      <Text style={{ color: "#5E6E69" }}>
        Đối chiếu chuyển khoản của học viên, kích hoạt gói tập, xếp lịch lớp và
        xuất hóa đơn điện tử
      </Text>

      <Card style={{ marginTop: 16, borderRadius: 12, borderColor: "#E4E1D8" }}>
        <Space wrap style={{ marginBottom: 16 }}>
          <Select
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            style={{ width: 200 }}
            options={[
              { value: "CHO_XAC_NHAN", label: "Chờ xác nhận" },
              { value: "THANH_CONG", label: "Thành công" },
              { value: "THAT_BAI", label: "Thất bại" },
              { value: "", label: "Tất cả trạng thái" },
            ]}
          />
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Tìm tên, email học viên, mã DK..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            style={{ width: 280 }}
          />
          <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
            Làm mới
          </Button>
        </Space>

        {isError ? (
          <Alert
            type="error"
            showIcon
            message="Không tải được danh sách giao dịch thanh toán"
          />
        ) : (
          <Table<StaffThanhToanResponse>
            rowKey="thanhToanId"
            loading={isLoading}
            columns={columns}
            dataSource={data}
            pagination={{ pageSize: 10 }}
            locale={{
              emptyText: <Empty description="Không có giao dịch nào phù hợp" />,
            }}
          />
        )}
      </Card>

      <Modal
        title={`Xác nhận giao dịch #TT${approveTarget?.thanhToanId ?? ""}`}
        open={!!approveTarget}
        onCancel={() => setApproveTarget(null)}
        onOk={handleConfirmApprove}
        confirmLoading={approveMutation.isPending}
        okText="Xác nhận & Xuất hóa đơn"
        cancelText="Hủy"
      >
        {approveTarget && (
          <>
            <p>
              <strong>Học viên:</strong> {approveTarget.tenHocVien} (
              {approveTarget.emailHocVien})
            </p>
            <p>
              <strong>Nội dung CK:</strong>{" "}
              <Text code>{approveTarget.noiDungChuyenKhoan}</Text>
            </p>
            <p>
              <strong>Số tiền:</strong> {formatVnd(approveTarget.soTien)}
            </p>
            <Form form={approveForm} layout="vertical">
              <Form.Item
                name="maGiaoDich"
                label="Mã giao dịch ngân hàng (tùy chọn)"
              >
                <Input placeholder="VD: FT26339123456" />
              </Form.Item>
              <Form.Item name="ghiChuHoaDon" label="Ghi chú hóa đơn">
                <Input />
              </Form.Item>
            </Form>
          </>
        )}
      </Modal>
    </div>
  );
};

export default StaffThanhToanPage;
