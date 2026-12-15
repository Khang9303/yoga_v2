import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Alert, Button, Card, Form, Input, Typography } from "antd";
import { authRecoveryApi } from "../../api/authRecoveryApi";

const { Title } = Typography;

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialToken = searchParams.get("token") ?? "";
  const [form] = Form.useForm<{
    token: string;
    matKhauMoi: string;
    xacNhanMatKhau: string;
  }>();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const onFinish = async (values: { token: string; matKhauMoi: string }) => {
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await authRecoveryApi.datLaiMatKhau({
        token: values.token,
        matKhauMoi: values.matKhauMoi,
      });
      setSuccessMsg(res.message);
      setTimeout(() => navigate("/dang-nhap"), 1200);
    } catch (err: unknown) {
      const apiMsg =
        typeof err === "object" && err !== null && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : undefined;
      setErrorMsg(apiMsg || "Không thể đặt lại mật khẩu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 440, margin: "48px auto", padding: "0 16px" }}>
      <Card style={{ borderRadius: 10, borderColor: "#E4E1D8" }}>
        <Title level={3} style={{ marginTop: 0 }}>
          Đặt lại mật khẩu
        </Title>
        {errorMsg && (
          <Alert
            type="error"
            showIcon
            message={errorMsg}
            style={{ marginBottom: 16 }}
          />
        )}
        {successMsg && (
          <Alert
            type="success"
            showIcon
            message={successMsg}
            style={{ marginBottom: 16 }}
          />
        )}
        <Form
          form={form}
          layout="vertical"
          initialValues={{ token: initialToken }}
          onFinish={onFinish}
        >
          <Form.Item
            name="token"
            label="Token"
            rules={[{ required: true, message: "Vui lòng nhập token" }]}
          >
            <Input placeholder="Dán token từ email" />
          </Form.Item>
          <Form.Item
            name="matKhauMoi"
            label="Mật khẩu mới"
            rules={[
              { required: true, message: "Vui lòng nhập mật khẩu mới" },
              { min: 8, message: "Mật khẩu tối thiểu 8 ký tự" },
            ]}
          >
            <Input.Password placeholder="Ít nhất 8 ký tự" />
          </Form.Item>
          <Form.Item
            name="xacNhanMatKhau"
            label="Nhập lại mật khẩu mới"
            dependencies={["matKhauMoi"]}
            rules={[
              { required: true, message: "Vui lòng nhập lại mật khẩu" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("matKhauMoi") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error("Mật khẩu nhập lại không khớp"),
                  );
                },
              }),
            ]}
          >
            <Input.Password placeholder="Nhập lại mật khẩu mới" />
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            block
            style={{ marginBottom: 12 }}
          >
            Lưu mật khẩu mới
          </Button>
        </Form>
        <div style={{ textAlign: "center" }}>
          <Link to="/dang-nhap">Quay lại đăng nhập</Link>
        </div>
      </Card>
    </div>
  );
}
