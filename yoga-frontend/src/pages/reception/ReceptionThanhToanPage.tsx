import React, { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Divider,
  Form,
  Input,
  Result,
  Select,
  Space,
  Tag,
  Typography,
  message,
} from "antd";
import { PrinterOutlined, ReloadOutlined } from "@ant-design/icons";
import { useLeTanHocVien } from "../../hooks/useLeTanHocVien";
import { useCreateLeTanThuTien } from "../../hooks/useLeTanThuTien";
import StaffThanhToanPage from "../admin/StaffThanhToanPage";
import type {
  LeTanThuTienRequest,
  LeTanThuTienResponse,
} from "../../types/leTanThuTien";

const { Title, Text } = Typography;

const formatVnd = (amount: number): string =>
  `${Number(amount || 0).toLocaleString("vi-VN")} đ`;

const ReceptionThanhToanPage: React.FC = () => {
  const [selectedHocVienId, setSelectedHocVienId] = useState<number | null>(
    null,
  );
  const [receipt, setReceipt] = useState<LeTanThuTienResponse | null>(null);
  const [staffTableKey, setStaffTableKey] = useState<number>(0);
  const [form] = Form.useForm<{
    dangKyId: number;
    ghiChu?: string;
  }>();

  const {
    data: students = [],
    isLoading: loadingStudents,
    refetch: refetchStudents,
  } = useLeTanHocVien("");
  const thuTienMutation = useCreateLeTanThuTien();

  const chosenStudent = useMemo(
    () => students.find((s) => s.hocVienId === selectedHocVienId) ?? null,
    [students, selectedHocVienId],
  );

  const pendingRegistrations = useMemo(() => {
    if (!chosenStudent) return [];
    return (chosenStudent.danhSachGoi ?? []).filter(
      (g) =>
        g.trangThaiDangKy === "CHO_THANH_TOAN" &&
        g.trangThaiThanhToan === "CHUA_THANH_TOAN",
    );
  }, [chosenStudent]);

  const handleCashSubmit = async (values: {
    dangKyId: number;
    ghiChu?: string;
  }) => {
    const payload: LeTanThuTienRequest = {
      dangKyId: values.dangKyId,
      phuongThuc: "TIEN_MAT",
      ghiChu: values.ghiChu?.trim() || undefined,
    };
    try {
      const res = await thuTienMutation.mutateAsync(payload);
      setReceipt(res);
      message.success(res.thongDiep || "Thu tiền mặt thành công");
      form.resetFields(["dangKyId", "ghiChu"]);
      await refetchStudents();
      setStaffTableKey((k) => k + 1);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      message.error(
        e?.response?.data?.message ||
          "Không thể ghi nhận thu tiền mặt tại quầy",
      );
    }
  };

  return (
    <div style={{ padding: "8px 4px" }}>
      <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
        Thu Tiền Tại Quầy & Xác Nhận Thanh Toán
      </Title>
      <Text style={{ color: "#5E6E69" }}>
        Thu tiền mặt để kích hoạt gói và xuất hóa đơn ngay; với chuyển khoản,
        kiểm tra và xác nhận trực tiếp tại danh sách bên dưới
      </Text>

      <Card style={{ marginTop: 16, borderRadius: 12, borderColor: "#E4E1D8" }}>
        <Title level={4} style={{ marginTop: 0 }}>
          1. Thu Tiền Mặt Tại Quầy (Kích Hoạt Gói Ngay)
        </Title>

        <div style={{ marginBottom: 16 }}>
          <Text strong style={{ display: "block", marginBottom: 8 }}>
            Chọn học viên
          </Text>
          <Space wrap>
            <Select
              showSearch
              allowClear
              loading={loadingStudents}
              placeholder="Tìm học viên theo tên hoặc email..."
              style={{ width: 420 }}
              value={selectedHocVienId}
              onChange={(val) => {
                setSelectedHocVienId(val ?? null);
                setReceipt(null);
                form.setFieldValue("dangKyId", undefined);
              }}
              filterOption={(input, option) =>
                String(option?.label ?? "")
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
              options={students.map((s) => ({
                value: s.hocVienId,
                label: `${s.hoTen} (${s.email})`,
              }))}
            />
            <Button
              icon={<ReloadOutlined />}
              onClick={() => {
                refetchStudents();
                setStaffTableKey((k) => k + 1);
              }}
            >
              Làm mới
            </Button>
          </Space>
        </div>

        {selectedHocVienId && pendingRegistrations.length === 0 && (
          <Alert
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
            message="Học viên này hiện không có đơn đăng ký nào đang chờ thanh toán."
          />
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={handleCashSubmit}
          style={{ maxWidth: 520 }}
        >
          <Form.Item
            name="dangKyId"
            label="Đơn đăng ký chờ thanh toán"
            rules={[{ required: true, message: "Vui lòng chọn đơn đăng ký" }]}
          >
            <Select
              disabled={!selectedHocVienId || pendingRegistrations.length === 0}
              placeholder="Chọn đơn đăng ký"
              options={pendingRegistrations.map((g) => ({
                value: g.dangKyId,
                label: `#DK${g.dangKyId} — ${g.tenKhoaHoc} (${g.tenLop}) • ${formatVnd(g.giaTien)}`,
              }))}
            />
          </Form.Item>

          <Form.Item name="ghiChu" label="Ghi chú hóa đơn (tùy chọn)">
            <Input placeholder="VD: Thu tiền mặt trực tiếp tại quầy" />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={thuTienMutation.isPending}
              disabled={!selectedHocVienId || pendingRegistrations.length === 0}
            >
              Thu tiền mặt & xuất hóa đơn
            </Button>
          </Form.Item>
        </Form>

        {receipt && (
          <Result
            status="success"
            title={receipt.thongDiep}
            subTitle={`Mã thanh toán #${receipt.thanhToanId} • Đơn #DK${receipt.dangKyId}`}
            extra={[
              receipt.maHoaDon && (
                <Button
                  key="print"
                  icon={<PrinterOutlined />}
                  onClick={() => window.print()}
                >
                  In / Lưu hóa đơn {receipt.maHoaDon}
                </Button>
              ),
            ].filter(Boolean)}
          >
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Học viên">
                {receipt.tenHocVien}
              </Descriptions.Item>
              <Descriptions.Item label="Khóa học / Lớp">
                {receipt.tenKhoaHoc} ({receipt.tenLop})
              </Descriptions.Item>
              <Descriptions.Item label="Số tiền">
                <Text strong style={{ color: "#3F6B5C" }}>
                  {formatVnd(receipt.soTien)}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Phương thức">
                {receipt.phuongThucThanhToan}
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái thanh toán">
                <Tag color="#3F8F5B">{receipt.trangThaiThanhToan}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái đăng ký">
                <Tag>{receipt.trangThaiDangKy}</Tag>
              </Descriptions.Item>
              {receipt.ngayHetHan && (
                <Descriptions.Item label="Ngày hết hạn gói">
                  {receipt.ngayHetHan}
                </Descriptions.Item>
              )}
              {receipt.maHoaDon && (
                <Descriptions.Item label="Mã hóa đơn">
                  <Text strong code>
                    {receipt.maHoaDon}
                  </Text>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Result>
        )}

        <Divider />

        <Title level={4} style={{ marginTop: 0 }}>
          2. Xác Nhận Chuyển Khoản & Quản Lý Hóa Đơn
        </Title>
        <StaffThanhToanPage key={staffTableKey} />
      </Card>
    </div>
  );
};

export default ReceptionThanhToanPage;
