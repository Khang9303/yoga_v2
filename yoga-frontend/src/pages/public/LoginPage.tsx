import { useMutation } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Card,
  Divider,
  Form,
  Input,
  Typography,
  message,
} from "antd";
import { GoogleOutlined, LockOutlined, MailOutlined } from "@ant-design/icons";
import { AxiosError } from "axios";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "../../api/authApi";
import { getDefaultRouteByRole, useAuth } from "../../auth/AuthContext";
import type { ApiErrorResponse } from "../../types/api";
import type { LoginRequest } from "../../types/auth";

const { Title, Text } = Typography;

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export default function LoginPage() {
  const [form] = Form.useForm<LoginRequest>();
  const [searchParams] = useSearchParams();
  const oauth2ErrorMessage =
    searchParams.get("oauth2Error") === "true"
      ? searchParams.get("error") ||
        "Đăng nhập bằng Google thất bại. Vui lòng thử lại."
      : null;
  const [errorAlert, setErrorAlert] = useState<string | null>(
    oauth2ErrorMessage,
  );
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

  const handleGoogleLogin = () => {
    window.location.href = `${API_BASE_URL}/oauth2/authorization/google`;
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
            style={{ marginBottom: 8 }}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Nhập mật khẩu"
              size="large"
            />
          </Form.Item>

          <div style={{ textAlign: "right", marginBottom: 16 }}>
            <Link
              to="/quen-mat-khau"
              style={{ color: "#3F6B5C", fontSize: 13, fontWeight: 500 }}
            >
              Quên mật khẩu?
            </Link>
          </div>

          <Form.Item style={{ marginBottom: 12 }}>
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

        <Divider
          plain
          style={{ margin: "12px 0", color: "#8C8C8C", fontSize: 13 }}
        >
          hoặc
        </Divider>

        <Button
          icon={<GoogleOutlined />}
          size="large"
          block
          onClick={handleGoogleLogin}
          style={{
            marginBottom: 16,
            borderColor: "#D9D6CC",
            fontWeight: 500,
          }}
        >
          Đăng nhập bằng Google
        </Button>

        <div style={{ textAlign: "center", marginTop: 8 }}>
          <Text type="secondary">Chưa có tài khoản học viên? </Text>
          <Link to="/dang-ky" style={{ color: "#3F6B5C", fontWeight: 500 }}>
            Đăng ký ngay
          </Link>
        </div>

        <div style={{ textAlign: "center", marginTop: 6 }}>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Chưa xác thực email?{" "}
          </Text>
          <Link
            to="/xac-thuc-email"
            style={{ color: "#3F6B5C", fontSize: 13, fontWeight: 500 }}
          >
            Gửi lại xác thực
          </Link>
        </div>
      </Card>
    </div>
  );
}
