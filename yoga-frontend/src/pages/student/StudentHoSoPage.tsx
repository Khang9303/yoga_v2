import React, { useEffect } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  message,
  Row,
  Switch,
  Typography,
} from "antd";
import {
  HeartOutlined,
  LockOutlined,
  SaveOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  useDoiMatKhau,
  useHocVienHoSo,
  useUpdateHocVienHoSo,
} from "../../hooks/useHocVienHoSo";

const { Title, Text } = Typography;

interface HoSoFormValues {
  hoTen: string;
  email: string;
  soDienThoai: string;
  tienSuBenhLy: string;
  mucTieuTapLuyen: string;
  ghiChuChoHLV: string;
  dongYChiaSeHLV: boolean;
}

interface PasswordFormValues {
  matKhauHienTai: string;
  matKhauMoi: string;
  xacNhanMatKhauMoi: string;
}

const StudentHoSoPage: React.FC = () => {
  const [profileForm] = Form.useForm<HoSoFormValues>();
  const [passwordForm] = Form.useForm<PasswordFormValues>();

  const { data, isLoading, isError, refetch } = useHocVienHoSo();
  const updateMutation = useUpdateHocVienHoSo();
  const passwordMutation = useDoiMatKhau();

  useEffect(() => {
    if (data) {
      profileForm.setFieldsValue({
        hoTen: data.hoTen,
        email: data.email,
        soDienThoai: data.soDienThoai ?? "",
        tienSuBenhLy: data.tienSuBenhLy ?? "",
        mucTieuTapLuyen: data.mucTieuTapLuyen ?? "",
        ghiChuChoHLV: data.ghiChuChoHLV ?? "",
        dongYChiaSeHLV: Boolean(data.dongYChiaSeHLV),
      });
    }
  }, [data, profileForm]);

  const handleSaveProfile = async (values: HoSoFormValues) => {
    try {
      await updateMutation.mutateAsync({
        hoTen: values.hoTen.trim(),
        soDienThoai: values.soDienThoai.trim() || null,
        tienSuBenhLy: values.tienSuBenhLy.trim() || null,
        mucTieuTapLuyen: values.mucTieuTapLuyen.trim() || null,
        ghiChuChoHLV: values.ghiChuChoHLV.trim() || null,
        dongYChiaSeHLV: Boolean(values.dongYChiaSeHLV),
      });
      message.success("Đã cập nhật hồ sơ cá nhân và sức khỏe");
    } catch (err: unknown) {
      const msg =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: unknown } } }).response
          ?.data?.message === "string"
          ? (err as { response: { data: { message: string } } }).response.data
              .message
          : "Không thể cập nhật hồ sơ";
      message.error(msg);
    }
  };

  const handleChangePassword = async (values: PasswordFormValues) => {
    try {
      await passwordMutation.mutateAsync({
        matKhauHienTai: values.matKhauHienTai,
        matKhauMoi: values.matKhauMoi,
      });
      passwordForm.resetFields();
      message.success("Đổi mật khẩu thành công");
    } catch (err: unknown) {
      const msg =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: unknown } } }).response
          ?.data?.message === "string"
          ? (err as { response: { data: { message: string } } }).response.data
              .message
          : "Đổi mật khẩu thất bại";
      message.error(msg);
    }
  };

  if (isError) {
    return (
      <div style={{ padding: 20 }}>
        <Alert
          type="error"
          showIcon
          message="Không thể tải thông tin hồ sơ học viên"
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
      <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
        Hồ Sơ Cá Nhân & Tiền Sử Sức Khỏe
      </Title>
      <Text style={{ color: "#5E6E69" }}>
        Quản lý thông tin liên hệ, mục tiêu tập luyện, tiền sử bệnh lý và quyền
        chia sẻ với huấn luyện viên
      </Text>

      <Card
        loading={isLoading}
        style={{ marginTop: 16, borderColor: "#E4E1D8", borderRadius: 12 }}
      >
        <Form<HoSoFormValues>
          form={profileForm}
          layout="vertical"
          onFinish={handleSaveProfile}
        >
          <Title level={5} style={{ marginTop: 0, color: "#2B3A36" }}>
            <UserOutlined style={{ marginRight: 8, color: "#3F6B5C" }} />
            Thông tin cá nhân
          </Title>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="hoTen"
                label="Họ và tên"
                rules={[{ required: true, message: "Vui lòng nhập họ và tên" }]}
              >
                <Input placeholder="Nhập họ và tên" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="email" label="Email">
                <Input disabled />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="soDienThoai"
                label="Số điện thoại"
                rules={[
                  {
                    pattern: /^$|^[0-9+\-\s]{8,15}$/,
                    message: "Số điện thoại không hợp lệ",
                  },
                ]}
              >
                <Input placeholder="VD: 0912345678" />
              </Form.Item>
            </Col>
          </Row>

          <Divider />

          <Title level={5} style={{ color: "#2B3A36" }}>
            <HeartOutlined style={{ marginRight: 8, color: "#3F6B5C" }} />
            Thông tin sức khỏe & Chia sẻ với HLV
          </Title>

          <Alert
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
            message="Quyền riêng tư dữ liệu sức khỏe"
            description="Huấn luyện viên chỉ có thể xem tiền sử bệnh lý và lưu ý của bạn khi bạn bật công tắc chia sẻ bên dưới và có lịch học với HLV đó."
          />

          <Form.Item
            name="dongYChiaSeHLV"
            label="Cho phép Huấn luyện viên xem hồ sơ sức khỏe của tôi"
            valuePropName="checked"
          >
            <Switch
              checkedChildren="Chia sẻ"
              unCheckedChildren="Không chia sẻ"
            />
          </Form.Item>

          <Form.Item name="mucTieuTapLuyen" label="Mục tiêu tập luyện">
            <Input placeholder="VD: Giảm đau lưng dưới, tăng dẻo dai, thư giãn..." />
          </Form.Item>

          <Form.Item name="tienSuBenhLy" label="Tiền sử bệnh lý / Chấn thương">
            <Input.TextArea
              rows={3}
              placeholder="Ghi rõ các vấn đề về cột sống, khớp gối, huyết áp, thai kỳ (nếu có)..."
            />
          </Form.Item>

          <Form.Item
            name="ghiChuChoHLV"
            label="Ghi chú thêm cho Huấn luyện viên"
          >
            <Input.TextArea
              rows={2}
              placeholder="Lưu ý tư thế cần hỗ trợ hoặc mức cường độ mong muốn..."
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            icon={<SaveOutlined />}
            loading={updateMutation.isPending}
          >
            Lưu hồ sơ
          </Button>
        </Form>
      </Card>

      {data?.provider === "LOCAL" && (
        <Card
          style={{ marginTop: 16, borderColor: "#E4E1D8", borderRadius: 12 }}
        >
          <Title level={5} style={{ marginTop: 0, color: "#2B3A36" }}>
            <LockOutlined style={{ marginRight: 8, color: "#3F6B5C" }} />
            Đổi mật khẩu
          </Title>

          <Form<PasswordFormValues>
            form={passwordForm}
            layout="vertical"
            onFinish={handleChangePassword}
          >
            <Row gutter={16}>
              <Col xs={24} md={8}>
                <Form.Item
                  name="matKhauHienTai"
                  label="Mật khẩu hiện tại"
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng nhập mật khẩu hiện tại",
                    },
                  ]}
                >
                  <Input.Password />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item
                  name="matKhauMoi"
                  label="Mật khẩu mới"
                  rules={[
                    { required: true, message: "Vui lòng nhập mật khẩu mới" },
                    { min: 8, message: "Mật khẩu mới tối thiểu 8 ký tự" },
                  ]}
                >
                  <Input.Password />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item
                  name="xacNhanMatKhauMoi"
                  label="Nhập lại mật khẩu mới"
                  dependencies={["matKhauMoi"]}
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng xác nhận mật khẩu mới",
                    },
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
                  <Input.Password />
                </Form.Item>
              </Col>
            </Row>

            <Button
              type="primary"
              htmlType="submit"
              loading={passwordMutation.isPending}
            >
              Đổi mật khẩu
            </Button>
          </Form>
        </Card>
      )}
    </div>
  );
};

export default StudentHoSoPage;
