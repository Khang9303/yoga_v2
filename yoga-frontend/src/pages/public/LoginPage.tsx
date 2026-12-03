import { useMutation } from "@tanstack/react-query";
import { Alert, Button, Card, Form, Input, Typography, message } from "antd";
import { LockOutlined, MailOutlined } from "@ant-design/icons";
import { AxiosError } from "axios";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "../../api/authApi";
import { getDefaultRouteByRole, useAuth } from "../../auth/AuthContext";
import type { ApiErrorResponse } from "../../types/api";
import type { LoginRequest } from "../../types/auth";

const { Title, Text } = Typography;

export default function LoginPage() {
  const [form] = Form.useForm<LoginRequest>();
  const [errorAlert, setErrorAlert] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();

  const loginMutation = useMutation({
    mutationFn: (values: LoginRequest) => authApi.login(values),
    onSuccess: (data) => {
      setErrorAlert(null);
      login(data);
      message.success(`Xin chào, ${data.user.hoTen}!`);

      const redirectUrl = searchParams.get("redirect");
      if (redirectUrl && redirectUrl.startsWith("/")) {
        navigate(redirectUrl, { replace: true });
      } else {
        navigate(getDefaultRouteByRole(data.user.vaiTro), { replace: true });
      }
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      const serverMessage =
        error.response?.data?.message ||
        "Đăng nhập thất bại, vui lòng kiểm tra lại thông tin.";
      setErrorAlert(serverMessage);
    },
  });

  const handleFinish = (values: LoginRequest) => {
    setErrorAlert(null);
    loginMutation.mutate(values);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 16px",
        backgroundColor: "#F7F5F0",
      }}
    >
      <Card style={{ width: "100%", maxWidth: 440, borderColor: "#E4E1D8" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <Title level={3} style={{ color: "#3F6B5C", marginBottom: 4 }}>
            Đăng nhập Hệ thống Yoga
          </Title>
          <Text type="secondary">
            Quản lý lịch tập, gói học và thông tin sức khỏe
          </Text>
        </div>

        {errorAlert && (
          <Alert
            type="error"
            showIcon
            message={errorAlert}
            style={{ marginBottom: 16 }}
            closable
            onClose={() => setErrorAlert(null)}
          />
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          requiredMark="optional"
        >
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Vui lòng nhập email" },
              { type: "email", message: "Email không đúng định dạng" },
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="admin@yoga.local"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Mật khẩu"
            name="matKhau"
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Nhập mật khẩu"
              size="large"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 12, marginTop: 24 }}>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={loginMutation.isPending}
            >
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: "center", marginTop: 8 }}>
          <Text type="secondary">Chưa có tài khoản học viên? </Text>
          <Link to="/dang-ky" style={{ color: "#3F6B5C", fontWeight: 500 }}>
            Đăng ký ngay
          </Link>
        </div>
      </Card>
    </div>
  );
}
