import { useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Button, Card, Form, Input, Typography } from "antd";
import { authRecoveryApi } from "../../api/authRecoveryApi";

const { Title, Text } = Typography;

export default function ForgotPasswordPage() {
  const [form] = Form.useForm<{ email: string }>();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const onFinish = async (values: { email: string }) => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await authRecoveryApi.quenMatKhau(values.email);
      setMessage(res.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 440, margin: "48px auto", padding: "0 16px" }}>
      <Card style={{ borderRadius: 10, borderColor: "#E4E1D8" }}>
        <Title level={3} style={{ marginTop: 0 }}>
          Quên mật khẩu
        </Title>
        <Text type="secondary" style={{ display: "block", marginBottom: 16 }}>
          Nhập email tài khoản để nhận liên kết đặt lại mật khẩu.
        </Text>
        {message && (
          <Alert
            type="info"
            showIcon
            message={message}
            style={{ marginBottom: 16 }}
          />
        )}
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Vui lòng nhập email" },
              { type: "email", message: "Email không hợp lệ" },
            ]}
          >
            <Input placeholder="nhap-email@domain.com" />
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            block
            style={{ marginBottom: 12 }}
          >
            Gửi yêu cầu đặt lại mật khẩu
          </Button>
        </Form>
        <div style={{ textAlign: "center" }}>
          <Link to="/dang-nhap">Quay lại đăng nhập</Link>
        </div>
      </Card>
    </div>
  );
}
