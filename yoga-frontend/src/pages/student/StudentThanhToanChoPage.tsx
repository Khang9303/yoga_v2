import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Result,
  Space,
  Tag,
  Typography,
  message,
} from "antd";
import {
  ArrowLeftOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  CopyOutlined,
} from "@ant-design/icons";
import { useNavigate, useParams } from "react-router-dom";
import { useChiTietDangKy, useHuyDangKy } from "../../hooks/useHocVienDangKy";

const { Title, Text, Paragraph } = Typography;

const formatRemaining = (hanGiuCho: string | null, nowMs: number): string => {
  if (!hanGiuCho) return "Không giới hạn";
  const targetMs = new Date(hanGiuCho).getTime();
  const diffSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const formatVnd = (amount: number): string =>
  `${Number(amount || 0).toLocaleString("vi-VN")} đ`;

const StudentThanhToanChoPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dangKyId = id ? Number(id) : undefined;

  const { data, isLoading, isError, refetch } = useChiTietDangKy(dangKyId);
  const huyMutation = useHuyDangKy();
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (data?.hanGiuCho && data.trangThaiDangKy === "CHO_THANH_TOAN") {
        const targetMs = new Date(data.hanGiuCho).getTime();
        if (current >= targetMs) {
          refetch();
        }
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [data?.hanGiuCho, data?.trangThaiDangKy, refetch]);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      message.success("Đã sao chép nội dung chuyển khoản");
    } catch {
      message.info(`Nội dung: ${text}`);
    }
  };

  const handleCancel = async () => {
    if (!data) return;
    try {
      await huyMutation.mutateAsync(data.dangKyId);
      message.success("Đã hủy giữ chỗ");
      refetch();
    } catch (err: unknown) {
      const msg =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: unknown } } }).response
          ?.data?.message === "string"
          ? (err as { response: { data: { message: string } } }).response.data
              .message
          : "Không thể hủy đơn đăng ký";
      message.error(msg);
    }
  };

  if (isError) {
    return (
      <div style={{ padding: 20 }}>
        <Alert
          type="error"
          showIcon
          message="Không tải được thông tin giữ chỗ"
          action={
            <Button size="small" onClick={() => refetch()}>
              Thử lại
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div style={{ padding: "16px 20px" }}>
      <Button
        icon={<ArrowLeftOutlined />}
        style={{ marginBottom: 12 }}
        onClick={() => navigate("/hoc-vien/dang-ky-khoa-hoc")}
      >
        Quay lại danh sách đăng ký
      </Button>

      <Card
        loading={isLoading}
        style={{ borderRadius: 12, borderColor: "#E4E1D8" }}
      >
        {data && (
          <>
            <Space
              align="center"
              style={{
                justifyContent: "space-between",
                width: "100%",
                marginBottom: 12,
              }}
              wrap
            >
              <div>
                <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
                  Giữ Chỗ & Thông Tin Chuyển Khoản (#DK{data.dangKyId})
                </Title>
                <Text style={{ color: "#5E6E69" }}>
                  {data.thongTinThanhToan}
                </Text>
              </div>
              <Tag
                color={
                  data.trangThaiDangKy === "CHO_THANH_TOAN"
                    ? "#D89614"
                    : "#8A8F98"
                }
              >
                {data.trangThaiDangKy}
              </Tag>
            </Space>

            {data.trangThaiDangKy === "CHO_THANH_TOAN" ? (
              <Alert
                type="warning"
                showIcon
                icon={<ClockCircleOutlined />}
                style={{ marginBottom: 16 }}
                message={`Thời gian giữ chỗ còn lại: ${formatRemaining(data.hanGiuCho, nowMs)}`}
                description="Vui lòng chuyển khoản đúng số tiền và nội dung bên dưới trước khi hết thời gian giữ chỗ."
              />
            ) : (
              <Result
                status="info"
                title={`Đơn đăng ký hiện ở trạng thái: ${data.trangThaiDangKy}`}
                subTitle="Chỗ giữ không còn hiệu lực trên đơn này."
              />
            )}

            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Khóa học">
                {data.tenKhoaHoc}
              </Descriptions.Item>
              <Descriptions.Item label="Lớp học">
                {data.tenLop ?? "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Số buổi gói">
                {data.soBuoiToiDa} buổi
              </Descriptions.Item>
              <Descriptions.Item label="Số tiền cần thanh toán">
                <Text strong style={{ color: "#3F6B5C" }}>
                  {formatVnd(data.soTien)}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Nội dung chuyển khoản">
                <Space>
                  <Text code>{data.noiDungChuyenKhoan}</Text>
                  <Button
                    size="small"
                    icon={<CopyOutlined />}
                    onClick={() => handleCopy(data.noiDungChuyenKhoan)}
                  >
                    Sao chép
                  </Button>
                </Space>
              </Descriptions.Item>
            </Descriptions>

            <Paragraph style={{ marginTop: 16, color: "#5E6E69" }}>
              Sau khi thanh toán thành công, gói tập và lịch học của bạn sẽ được
              kích hoạt cùng hóa đơn điện tử tại mục{" "}
              <strong>Giao dịch & Hóa đơn</strong>.
            </Paragraph>

            {data.trangThaiDangKy === "CHO_THANH_TOAN" && (
              <Space style={{ marginTop: 8 }}>
                <Button
                  danger
                  icon={<CloseCircleOutlined />}
                  loading={huyMutation.isPending}
                  onClick={handleCancel}
                >
                  Hủy giữ chỗ
                </Button>
              </Space>
            )}
          </>
        )}
      </Card>
    </div>
  );
};

export default StudentThanhToanChoPage;
