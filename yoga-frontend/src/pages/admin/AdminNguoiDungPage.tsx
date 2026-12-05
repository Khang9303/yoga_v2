import React, { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Row,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  CalendarOutlined,
  EditOutlined,
  EyeOutlined,
  KeyOutlined,
  LockOutlined,
  PlusOutlined,
  SearchOutlined,
  UnlockOutlined,
} from "@ant-design/icons";
import AdminGioLamViecDrawer from "../../components/admin/AdminGioLamViecDrawer";
import {
  useAdminNguoiDungList,
  useCreateNhanSu,
  useResetMatKhau,
  useUpdateKhoaTaiKhoan,
  useUpdateNguoiDung,
} from "../../hooks/useAdminNguoiDung";
import type {
  AdminCreateNhanSuFormValues,
  AdminNguoiDung,
  AdminResetMatKhauFormValues,
  AdminUpdateNguoiDungFormValues,
  NhanSuRoleInput,
  VaiTroCode,
} from "../../types/adminNguoiDung";

const { Title, Text, Paragraph } = Typography;

const ROLE_LABEL: Record<VaiTroCode, { text: string; color: string }> = {
  ROLE_ADMIN: { text: "Quản trị viên", color: "#24342F" },
  ROLE_LE_TAN: { text: "Lễ tân", color: "#3A7CA5" },
  ROLE_HLV: { text: "Huấn luyện viên", color: "#5B8E7D" },
  ROLE_HOC_VIEN: { text: "Học viên", color: "#3F6B5C" },
};

const getApiErrorMessage = (err: unknown, fallback: string): string => {
  if (typeof err === "object" && err !== null && "response" in err) {
    const response = (err as { response?: { data?: { message?: unknown } } })
      .response;
    if (typeof response?.data?.message === "string" && response.data.message) {
      return response.data.message;
    }
  }
  return fallback;
};

const isFormValidationError = (err: unknown): boolean =>
  typeof err === "object" && err !== null && "errorFields" in err;

const formatDateTime = (raw: string | null | undefined): string => {
  if (!raw) return "—";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const AdminNguoiDungPage: React.FC = () => {
  const [createForm] = Form.useForm<AdminCreateNhanSuFormValues>();
  const [editForm] = Form.useForm<AdminUpdateNguoiDungFormValues>();
  const [passwordForm] = Form.useForm<AdminResetMatKhauFormValues>();
  const selectedCreateRole = Form.useWatch("vaiTro", createForm);

  const [vaiTroFilter, setVaiTroFilter] = useState<VaiTroCode | undefined>(
    undefined,
  );
  const [trangThaiFilter, setTrangThaiFilter] = useState<boolean | undefined>(
    undefined,
  );
  const [keyword, setKeyword] = useState<string>("");
  const [page, setPage] = useState<number>(0);
  const [size, setSize] = useState<number>(10);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [detailUser, setDetailUser] = useState<AdminNguoiDung | null>(null);
  const [editingUser, setEditingUser] = useState<AdminNguoiDung | null>(null);
  const [resetPasswordUser, setResetPasswordUser] =
    useState<AdminNguoiDung | null>(null);
  const [scheduleHlv, setScheduleHlv] = useState<{
    hlvId: number;
    tenHlv: string;
  } | null>(null);

  const { data, isLoading, isError } = useAdminNguoiDungList({
    vaiTro: vaiTroFilter,
    trangThai: trangThaiFilter,
    keyword: keyword.trim() || undefined,
    page,
    size,
  });

  const createMutation = useCreateNhanSu();
  const updateMutation = useUpdateNguoiDung();
  const lockMutation = useUpdateKhoaTaiKhoan();
  const resetPasswordMutation = useResetMatKhau();

  const openCreateModal = () => {
    createForm.resetFields();
    createForm.setFieldsValue({
      vaiTro: "ROLE_HLV",
      hoTen: "",
      email: "",
      soDienThoai: "",
      matKhauTam: "Yoga@2026",
      chuyenMon: "",
      soNamKinhNghiem: 1,
      tieuSu: "",
    });
    setIsCreateModalOpen(true);
  };

  const handleCreateSubmit = async () => {
    try {
      const values = await createForm.validateFields();
      const payload: AdminCreateNhanSuFormValues = {
        ...values,
        chuyenMon: values.vaiTro === "ROLE_HLV" ? values.chuyenMon : undefined,
        soNamKinhNghiem:
          values.vaiTro === "ROLE_HLV"
            ? (values.soNamKinhNghiem ?? 0)
            : undefined,
        tieuSu: values.vaiTro === "ROLE_HLV" ? values.tieuSu : undefined,
      };
      await createMutation.mutateAsync(payload);
      message.success("Tạo tài khoản nhân sự thành công");
      setIsCreateModalOpen(false);
    } catch (err: unknown) {
      if (isFormValidationError(err)) return;
      message.error(getApiErrorMessage(err, "Tạo tài khoản nhân sự thất bại"));
    }
  };

  const openEditModal = (record: AdminNguoiDung) => {
    setEditingUser(record);
    editForm.resetFields();
    editForm.setFieldsValue({
      hoTen: record.hoTen,
      soDienThoai: record.soDienThoai ?? "",
      trangThai: record.trangThai,
      chuyenMon: record.chuyenMon ?? "",
      soNamKinhNghiem: record.soNamKinhNghiem ?? 0,
      tieuSu: record.tieuSu ?? "",
    });
  };

  const handleEditSubmit = async () => {
    if (!editingUser) return;
    try {
      const values = await editForm.validateFields();
      const isHlv = editingUser.vaiTro === "ROLE_HLV";
      const payload: AdminUpdateNguoiDungFormValues = {
        hoTen: values.hoTen,
        soDienThoai: values.soDienThoai,
        trangThai: values.trangThai,
        chuyenMon: isHlv ? values.chuyenMon : undefined,
        soNamKinhNghiem: isHlv ? (values.soNamKinhNghiem ?? 0) : undefined,
        tieuSu: isHlv ? values.tieuSu : undefined,
      };
      const updated = await updateMutation.mutateAsync({
        id: editingUser.nguoiDungId,
        payload,
      });
      message.success("Cập nhật thông tin tài khoản thành công");
      if (detailUser?.nguoiDungId === updated.nguoiDungId) {
        setDetailUser(updated);
      }
      setEditingUser(null);
    } catch (err: unknown) {
      if (isFormValidationError(err)) return;
      message.error(getApiErrorMessage(err, "Cập nhật tài khoản thất bại"));
    }
  };

  const openResetPasswordModal = (record: AdminNguoiDung) => {
    setResetPasswordUser(record);
    passwordForm.resetFields();
    passwordForm.setFieldsValue({
      matKhauMoi: "",
      xacNhanMatKhau: "",
    });
  };

  const handleResetPasswordSubmit = async () => {
    if (!resetPasswordUser) return;
    try {
      const values = await passwordForm.validateFields();
      await resetPasswordMutation.mutateAsync({
        id: resetPasswordUser.nguoiDungId,
        matKhauMoi: values.matKhauMoi,
      });
      message.success(
        `Đã đặt lại mật khẩu cho tài khoản ${resetPasswordUser.email}`,
      );
      setResetPasswordUser(null);
    } catch (err: unknown) {
      if (isFormValidationError(err)) return;
      message.error(getApiErrorMessage(err, "Đặt lại mật khẩu thất bại"));
    }
  };

  const handleToggleLock = (record: AdminNguoiDung) => {
    const nextActive = !record.trangThai;
    const verb = nextActive ? "mở khóa" : "khóa";

    Modal.confirm({
      title: `Xác nhận ${verb} tài khoản`,
      content: `Bạn có chắc muốn ${verb} tài khoản "${record.hoTen}" (${record.email})? Hệ thống không xóa dữ liệu lịch sử.`,
      okText: "Xác nhận",
      cancelText: "Hủy",
      onOk: async () => {
        try {
          const updated = await lockMutation.mutateAsync({
            id: record.nguoiDungId,
            trangThai: nextActive,
          });
          message.success(`Đã ${verb} tài khoản thành công`);
          if (detailUser?.nguoiDungId === updated.nguoiDungId) {
            setDetailUser(updated);
          }
        } catch (err: unknown) {
          message.error(getApiErrorMessage(err, `Không thể ${verb} tài khoản`));
        }
      },
    });
  };

  const columns: ColumnsType<AdminNguoiDung> = [
    {
      title: "Mã",
      dataIndex: "nguoiDungId",
      key: "nguoiDungId",
      width: 68,
    },
    {
      title: "Họ tên & Liên hệ",
      key: "userInfo",
      render: (_, record) => (
        <div>
          <Text strong style={{ color: "#2B3A36" }}>
            {record.hoTen}
          </Text>
          <div style={{ fontSize: 12, color: "#5E6E69" }}>{record.email}</div>
          {record.soDienThoai && (
            <div style={{ fontSize: 12, color: "#5E6E69" }}>
              SĐT: {record.soDienThoai}
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Vai trò",
      dataIndex: "vaiTro",
      key: "vaiTro",
      width: 150,
      render: (role: VaiTroCode) => {
        const meta = ROLE_LABEL[role] ?? { text: role, color: "#5E6E69" };
        return <Tag color={meta.color}>{meta.text}</Tag>;
      },
    },
    {
      title: "Ngày tạo",
      dataIndex: "ngayTao",
      key: "ngayTao",
      width: 150,
      render: (ngayTao: string) => (
        <Text style={{ fontSize: 12, color: "#5E6E69" }}>
          {formatDateTime(ngayTao)}
        </Text>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "trangThai",
      key: "trangThai",
      width: 115,
      render: (active: boolean) => (
        <Tag color={active ? "#3F8F5B" : "#8A8F98"}>
          {active ? "Hoạt động" : "Đã khóa"}
        </Tag>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 415,
      align: "right",
      render: (_, record) => (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "flex-end",
            gap: 8,
          }}
        >
          {record.vaiTro === "ROLE_HLV" && record.hlvId && (
            <Button
              size="small"
              icon={<CalendarOutlined />}
              onClick={() =>
                setScheduleHlv({
                  hlvId: record.hlvId as number,
                  tenHlv: record.hoTen,
                })
              }
            >
              Giờ làm
            </Button>
          )}
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => setDetailUser(record)}
          >
            Chi tiết
          </Button>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
          >
            Sửa
          </Button>
          <Button
            size="small"
            icon={<KeyOutlined />}
            onClick={() => openResetPasswordModal(record)}
          >
            Mật khẩu
          </Button>
          <Button
            size="small"
            danger={record.trangThai}
            icon={record.trangThai ? <LockOutlined /> : <UnlockOutlined />}
            loading={lockMutation.isPending}
            onClick={() => handleToggleLock(record)}
          >
            {record.trangThai ? "Khóa" : "Mở"}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Row
        justify="space-between"
        align="middle"
        gutter={[16, 16]}
        style={{ marginBottom: 20 }}
      >
        <Col>
          <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
            Quản Lý Người Dùng & Nhân Sự
          </Title>
          <Text style={{ color: "#5E6E69" }}>
            Xem thông tin chi tiết, tạo tài khoản nhân sự, cập nhật hồ sơ, đặt
            lại mật khẩu và khóa/mở khóa tài khoản
          </Text>
        </Col>
        <Col>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={openCreateModal}
          >
            Tạo nhân sự
          </Button>
        </Col>
      </Row>

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Không thể tải danh sách người dùng"
          style={{ marginBottom: 16 }}
        />
      )}

      <Card style={{ borderColor: "#E4E1D8" }}>
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} md={8}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Tìm theo họ tên, email hoặc SĐT..."
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(0);
              }}
            />
          </Col>
          <Col xs={12} sm={6} md={6}>
            <Select<VaiTroCode | "ALL">
              style={{ width: "100%" }}
              value={vaiTroFilter ?? "ALL"}
              onChange={(val) => {
                setVaiTroFilter(val === "ALL" ? undefined : val);
                setPage(0);
              }}
              options={[
                { label: "Tất cả vai trò", value: "ALL" },
                { label: "Học viên", value: "ROLE_HOC_VIEN" },
                { label: "Huấn luyện viên", value: "ROLE_HLV" },
                { label: "Lễ tân", value: "ROLE_LE_TAN" },
                { label: "Quản trị viên", value: "ROLE_ADMIN" },
              ]}
            />
          </Col>
          <Col xs={12} sm={6} md={5}>
            <Select
              style={{ width: "100%" }}
              value={
                trangThaiFilter === undefined ? "ALL" : String(trangThaiFilter)
              }
              onChange={(val: string) => {
                if (val === "ALL") {
                  setTrangThaiFilter(undefined);
                } else {
                  setTrangThaiFilter(val === "true");
                }
                setPage(0);
              }}
              options={[
                { label: "Tất cả trạng thái", value: "ALL" },
                { label: "Hoạt động", value: "true" },
                { label: "Đã khóa", value: "false" },
              ]}
            />
          </Col>
        </Row>

        <Table<AdminNguoiDung>
          rowKey="nguoiDungId"
          loading={isLoading}
          columns={columns}
          dataSource={data?.content ?? []}
          scroll={{ x: 1120 }}
          pagination={{
            current: (data?.number ?? page) + 1,
            pageSize: data?.size ?? size,
            total: data?.totalElements ?? 0,
            showSizeChanger: true,
            onChange: (nextPage, nextSize) => {
              setPage(nextPage - 1);
              setSize(nextSize);
            },
          }}
        />
      </Card>

      <Modal
        title="Chi tiết tài khoản"
        width={600}
        centered
        open={!!detailUser}
        onCancel={() => setDetailUser(null)}
        footer={
          detailUser ? (
            <Space wrap>
              {detailUser.vaiTro === "ROLE_HLV" && detailUser.hlvId && (
                <Button
                  icon={<CalendarOutlined />}
                  onClick={() => {
                    const target = {
                      hlvId: detailUser.hlvId as number,
                      tenHlv: detailUser.hoTen,
                    };
                    setDetailUser(null);
                    setScheduleHlv(target);
                  }}
                >
                  Giờ làm
                </Button>
              )}
              <Button
                icon={<KeyOutlined />}
                onClick={() => {
                  const target = detailUser;
                  setDetailUser(null);
                  openResetPasswordModal(target);
                }}
              >
                Đổi mật khẩu
              </Button>
              <Button
                icon={<EditOutlined />}
                onClick={() => {
                  const target = detailUser;
                  setDetailUser(null);
                  openEditModal(target);
                }}
              >
                Sửa
              </Button>
              <Button type="primary" onClick={() => setDetailUser(null)}>
                Đóng
              </Button>
            </Space>
          ) : null
        }
      >
        {detailUser && (
          <Descriptions
            column={1}
            bordered
            size="middle"
            style={{ marginTop: 12 }}
            labelStyle={{ width: 150, fontWeight: 500 }}
          >
            <Descriptions.Item label="Mã người dùng">
              #{detailUser.nguoiDungId}
            </Descriptions.Item>
            <Descriptions.Item label="Họ và tên">
              <Text strong>{detailUser.hoTen}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Email">
              {detailUser.email}
            </Descriptions.Item>
            <Descriptions.Item label="Số điện thoại">
              {detailUser.soDienThoai || "Chưa cập nhật"}
            </Descriptions.Item>
            <Descriptions.Item label="Vai trò">
              <Tag color={ROLE_LABEL[detailUser.vaiTro]?.color ?? "#5E6E69"}>
                {ROLE_LABEL[detailUser.vaiTro]?.text ?? detailUser.vaiTro}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái">
              <Tag color={detailUser.trangThai ? "#3F8F5B" : "#8A8F98"}>
                {detailUser.trangThai ? "Hoạt động" : "Đã khóa"}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Ngày tạo">
              {formatDateTime(detailUser.ngayTao)}
            </Descriptions.Item>
            {detailUser.vaiTro === "ROLE_HLV" && (
              <>
                <Descriptions.Item label="Mã HLV">
                  {detailUser.hlvId ? `#${detailUser.hlvId}` : "—"}
                </Descriptions.Item>
                <Descriptions.Item label="Chuyên môn">
                  {detailUser.chuyenMon || "Chưa cập nhật"}
                </Descriptions.Item>
                <Descriptions.Item label="Kinh nghiệm">
                  {detailUser.soNamKinhNghiem ?? 0} năm
                </Descriptions.Item>
                <Descriptions.Item label="Tiểu sử">
                  <Paragraph style={{ marginBottom: 0 }}>
                    {detailUser.tieuSu || "Chưa cập nhật"}
                  </Paragraph>
                </Descriptions.Item>
              </>
            )}
          </Descriptions>
        )}
      </Modal>

      <AdminGioLamViecDrawer
        hlvId={scheduleHlv?.hlvId ?? null}
        tenHlv={scheduleHlv?.tenHlv ?? ""}
        open={!!scheduleHlv}
        onClose={() => setScheduleHlv(null)}
      />

      <Modal
        title="Tạo tài khoản nhân sự (HLV / Lễ tân)"
        open={isCreateModalOpen}
        onOk={handleCreateSubmit}
        onCancel={() => setIsCreateModalOpen(false)}
        confirmLoading={createMutation.isPending}
        okText="Tạo tài khoản"
        cancelText="Hủy"
      >
        <Form<AdminCreateNhanSuFormValues>
          form={createForm}
          layout="vertical"
          style={{ marginTop: 12 }}
        >
          <Form.Item
            name="vaiTro"
            label="Vai trò nhân sự"
            rules={[{ required: true, message: "Vui lòng chọn vai trò" }]}
          >
            <Select<NhanSuRoleInput>
              options={[
                { label: "Huấn luyện viên (ROLE_HLV)", value: "ROLE_HLV" },
                { label: "Lễ tân (ROLE_LE_TAN)", value: "ROLE_LE_TAN" },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="hoTen"
            label="Họ và tên"
            rules={[
              { required: true, message: "Vui lòng nhập họ tên" },
              { max: 100, message: "Tối đa 100 ký tự" },
            ]}
          >
            <Input placeholder="VD: Nguyễn Thu Hà" />
          </Form.Item>

          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="email"
                label="Email đăng nhập"
                rules={[
                  { required: true, message: "Vui lòng nhập email" },
                  { type: "email", message: "Email không hợp lệ" },
                ]}
              >
                <Input placeholder="nhansu@yoga.local" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="soDienThoai" label="Số điện thoại">
                <Input placeholder="0901234567" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="matKhauTam"
            label="Mật khẩu tạm (tối thiểu 8 ký tự)"
            rules={[
              { required: true, message: "Vui lòng nhập mật khẩu tạm" },
              { min: 8, message: "Mật khẩu tạm phải ít nhất 8 ký tự" },
            ]}
          >
            <Input.Password placeholder="Nhập mật khẩu tạm cho nhân sự" />
          </Form.Item>

          {selectedCreateRole === "ROLE_HLV" && (
            <>
              <Row gutter={12}>
                <Col xs={24} sm={14}>
                  <Form.Item name="chuyenMon" label="Chuyên môn Yoga">
                    <Input placeholder="VD: Hatha, Vinyasa, Trị liệu" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={10}>
                  <Form.Item
                    name="soNamKinhNghiem"
                    label="Số năm kinh nghiệm"
                    rules={[
                      {
                        type: "number",
                        min: 0,
                        message: "Không được nhỏ hơn 0",
                      },
                    ]}
                  >
                    <InputNumber min={0} max={50} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item name="tieuSu" label="Tiểu sử ngắn">
                <Input.TextArea
                  rows={2}
                  placeholder="Giới thiệu chứng chỉ, phong cách giảng dạy..."
                />
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>

      <Modal
        title={
          editingUser
            ? `Cập nhật thông tin: ${editingUser.hoTen}`
            : "Cập nhật thông tin tài khoản"
        }
        open={!!editingUser}
        onOk={handleEditSubmit}
        onCancel={() => setEditingUser(null)}
        confirmLoading={updateMutation.isPending}
        okText="Lưu thay đổi"
        cancelText="Hủy"
      >
        <Form<AdminUpdateNguoiDungFormValues>
          form={editForm}
          layout="vertical"
          style={{ marginTop: 12 }}
        >
          <Form.Item
            name="hoTen"
            label="Họ và tên"
            rules={[
              { required: true, message: "Vui lòng nhập họ tên" },
              { max: 100, message: "Tối đa 100 ký tự" },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item name="soDienThoai" label="Số điện thoại">
            <Input />
          </Form.Item>

          {editingUser?.vaiTro === "ROLE_HLV" && (
            <>
              <Row gutter={12}>
                <Col xs={24} sm={14}>
                  <Form.Item name="chuyenMon" label="Chuyên môn Yoga">
                    <Input />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={10}>
                  <Form.Item
                    name="soNamKinhNghiem"
                    label="Số năm kinh nghiệm"
                    rules={[
                      {
                        type: "number",
                        min: 0,
                        message: "Không được nhỏ hơn 0",
                      },
                    ]}
                  >
                    <InputNumber min={0} max={50} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item name="tieuSu" label="Tiểu sử ngắn">
                <Input.TextArea rows={3} />
              </Form.Item>
            </>
          )}

          <Form.Item
            name="trangThai"
            label="Trạng thái tài khoản"
            valuePropName="checked"
          >
            <Switch checkedChildren="Hoạt động" unCheckedChildren="Đã khóa" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={
          resetPasswordUser
            ? `Đặt lại mật khẩu: ${resetPasswordUser.hoTen} (${resetPasswordUser.email})`
            : "Đặt lại mật khẩu"
        }
        open={!!resetPasswordUser}
        onOk={handleResetPasswordSubmit}
        onCancel={() => setResetPasswordUser(null)}
        confirmLoading={resetPasswordMutation.isPending}
        okText="Cập nhật mật khẩu"
        cancelText="Hủy"
      >
        <Form<AdminResetMatKhauFormValues>
          form={passwordForm}
          layout="vertical"
          style={{ marginTop: 12 }}
        >
          <Form.Item
            name="matKhauMoi"
            label="Mật khẩu mới (tối thiểu 8 ký tự)"
            rules={[
              { required: true, message: "Vui lòng nhập mật khẩu mới" },
              { min: 8, message: "Mật khẩu mới phải có ít nhất 8 ký tự" },
            ]}
          >
            <Input.Password placeholder="Nhập mật khẩu mới" />
          </Form.Item>

          <Form.Item
            name="xacNhanMatKhau"
            label="Xác nhận mật khẩu mới"
            dependencies={["matKhauMoi"]}
            rules={[
              { required: true, message: "Vui lòng xác nhận mật khẩu mới" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("matKhauMoi") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error("Mật khẩu xác nhận không khớp"),
                  );
                },
              }),
            ]}
          >
            <Input.Password placeholder="Nhập lại mật khẩu mới" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminNguoiDungPage;
