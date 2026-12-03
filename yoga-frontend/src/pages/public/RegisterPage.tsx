import { useMutation } from "@tanstack/react-query";
import { Button, Card, Form, Input, Typography, message } from "antd";
import {
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { AxiosError } from "axios";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../../api/authApi";
import type { ApiErrorResponse } from "../../types/api";
import type { RegisterRequest } from "../../types/auth";

const { Title, Text } = Typography;

interface RegisterFormValues extends RegisterRequest {
  xacNhanMatKhau: string;
}

export default function RegisterPage() {
  const [form] = Form.useForm<RegisterFormValues>();
  const navigate = useNavigate();

  const registerMutation = useMutation({
    mutationFn: (values: RegisterRequest) => authApi.register(values),
    onSuccess: (data) => {
      message.success(
        data.message || "Đăng ký thành công! Vui lòng đăng nhập.",
      );
      navigate("/dang-nhap");
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      const status = error.response?.status;
      const serverMessage =
        error.response?.data?.message || "Đăng ký thất bại, vui lòng thử lại.";
      if (status === 409) {
        form.setFields([
          {
            name: "email",
            errors: [serverMessage],
          },
        ]);
      } else {
        message.error(serverMessage);
      }
    },
  });

  const handleFinish = (values: RegisterFormValues) => {
    registerMutation.mutate({
      hoTen: values.hoTen,
      email: values.email,
      soDienThoai: values.soDienThoai,
      matKhau: values.matKhau,
    });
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
      <Card style={{ width: "100%", maxWidth: 460, borderColor: "#E4E1D8" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <Title level={3} style={{ color: "#3F6B5C", marginBottom: 4 }}>
            Đăng ký tài khoản Học viên
          </Title>
          <Text type="secondary">
            Bắt đầu hành trình luyện tập Yoga cân bằng thân – tâm
          </Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          requiredMark="optional"
        >
          <Form.Item
            label="Họ và tên"
            name="hoTen"
            rules={[
              { required: true, message: "Vui lòng nhập họ và tên" },
              { max: 100, message: "Họ tên tối đa 100 ký tự" },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Nguyễn Văn An"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Vui lòng nhập địa chỉ email" },
              { type: "email", message: "Email không đúng định dạng" },
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="hocvien@example.com"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Số điện thoại"
            name="soDienThoai"
            rules={[
              {
                pattern: /^$|^[0-9]{9,15}$/,
                message: "Số điện thoại phải gồm 9 đến 15 chữ số",
              },
            ]}
          >
            <Input
              prefix={<PhoneOutlined />}
              placeholder="0901234567"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Mật khẩu"
            name="matKhau"
            rules={[
              { required: true, message: "Vui lòng nhập mật khẩu" },
              { min: 8, message: "Mật khẩu phải có tối thiểu 8 ký tự" },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Tối thiểu 8 ký tự"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Nhập lại mật khẩu"
            name="xacNhanMatKhau"
            dependencies={["matKhau"]}
            rules={[
              { required: true, message: "Vui lòng nhập lại mật khẩu" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("matKhau") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error("Mật khẩu nhập lại không khớp"),
                  );
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Nhập lại mật khẩu"
              size="large"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 12, marginTop: 24 }}>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={registerMutation.isPending}
            >
              Đăng ký tài khoản
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: "center", marginTop: 8 }}>
          <Text type="secondary">Đã có tài khoản? </Text>
          <Link to="/dang-nhap" style={{ color: "#3F6B5C", fontWeight: 500 }}>
            Đăng nhập ngay
          </Link>
        </div>
      </Card>
    </div>
  );
}
