import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Alert, Button, Card, Form, Input, Typography } from "antd";
import { authRecoveryApi } from "../../api/authRecoveryApi";

const { Title, Text } = Typography;

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >(token ? "loading" : "idle");
  const [msg, setMsg] = useState<string>("");
  const [resending, setResending] = useState(false);
  const [form] = Form.useForm<{ email: string }>();

  useEffect(() => {
    if (!token) return;
    let active = true;
    authRecoveryApi
      .xacThucEmail(token)
      .then((res) => {
        if (!active) return;
        setStatus("success");
        setMsg(res.message);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setStatus("error");
        const apiMsg =
          typeof err === "object" && err !== null && "response" in err
            ? (err as { response?: { data?: { message?: string } } }).response
                ?.data?.message
            : undefined;
        setMsg(apiMsg || "Xác thực email thất bại hoặc liên kết đã hết hạn.");
      });
    return () => {
      active = false;
    };
  }, [token]);

  const onResend = async (values: { email: string }) => {
    setResending(true);
    try {
      const res = await authRecoveryApi.guiXacThucEmail(values.email);
      setStatus("success");
      setMsg(res.message);
    } catch {
      setStatus("error");
      setMsg("Không thể gửi lại email xác thực.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div style={{ maxWidth: 460, margin: "48px auto", padding: "0 16px" }}>
      <Card style={{ borderRadius: 10, borderColor: "#E4E1D8" }}>
        <Title level={3} style={{ marginTop: 0 }}>
          Xác thực email
        </Title>
        {status === "loading" && (
          <Alert type="info" showIcon message="Đang xác thực liên kết..." />
        )}
        {status === "success" && (
          <Alert
            type="success"
            showIcon
            message={msg}
            style={{ marginBottom: 16 }}
          />
        )}
        {status === "error" && (
          <Alert
            type="error"
            showIcon
            message={msg}
            style={{ marginBottom: 16 }}
          />
        )}

        <Text type="secondary" style={{ display: "block", marginBottom: 12 }}>
          Chưa nhận được mail hoặc liên kết hết hạn? Nhập email để gửi lại:
        </Text>
        <Form form={form} layout="vertical" onFinish={onResend}>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Vui lòng nhập email" },
              { type: "email", message: "Email không hợp lệ" },
            ]}
          >
            <Input placeholder="hocvien@example.com" />
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={resending}
            block
            style={{ marginBottom: 12 }}
          >
            Gửi lại email xác thực
          </Button>
        </Form>

        <div style={{ textAlign: "center" }}>
          <Link to="/dang-nhap">Quay lại đăng nhập</Link>
        </div>
      </Card>
    </div>
  );
}
