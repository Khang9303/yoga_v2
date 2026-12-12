import React, { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Empty,
  Flex,
  Form,
  Input,
  Modal,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  CopyOutlined,
  EyeOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  useCreateLeTanHocVien,
  useLeTanHocVien,
} from "../../hooks/useLeTanHocVien";
import type {
  LeTanHocVienResponse,
  LeTanTaoHocVienRequest,
  LeTanTaoHocVienResponse,
} from "../../types/leTanHocVien";

const { Title, Text } = Typography;

const ReceptionHocVienPage: React.FC = () => {
  const [keywordInput, setKeywordInput] = useState<string>("");
  const [keywordQuery, setKeywordQuery] = useState<string>("");
  const [selectedStudent, setSelectedStudent] =
    useState<LeTanHocVienResponse | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [createdInfo, setCreatedInfo] =
    useState<LeTanTaoHocVienResponse | null>(null);
  const [form] = Form.useForm<LeTanTaoHocVienRequest>();

  const {
    data = [],
    isLoading,
    isError,
    refetch,
  } = useLeTanHocVien(keywordQuery);
  const createMutation = useCreateLeTanHocVien();

  const handleSearch = () => {
    setKeywordQuery(keywordInput.trim());
  };

  const handleOpenCreate = () => {
    form.resetFields();
    setIsCreateOpen(true);
  };

  const handleCreateSubmit = async (values: LeTanTaoHocVienRequest) => {
    try {
      const res = await createMutation.mutateAsync({
        hoTen: values.hoTen.trim(),
        email: values.email.trim(),
        soDienThoai: values.soDienThoai?.trim() || undefined,
        matKhauTam: values.matKhauTam?.trim() || undefined,
      });
      setIsCreateOpen(false);
      setCreatedInfo(res);
      message.success(res.thongDiep || "Tạo tài khoản học viên thành công");
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      const msg =
        e?.response?.data?.message || "Không thể tạo tài khoản học viên";
      if (msg.toLowerCase().includes("email")) {
        form.setFields([{ name: "email", errors: [msg] }]);
      } else {
        message.error(msg);
      }
    }
  };

  const handleCopyTempPass = async (pass: string) => {
    try {
      await navigator.clipboard.writeText(pass);
      message.success("Đã sao chép mật khẩu tạm");
    } catch {
      message.info(`Mật khẩu tạm: ${pass}`);
    }
  };

  const columns: ColumnsType<LeTanHocVienResponse> = [
    {
      title: "Học viên",
      key: "hocVien",
      render: (_, row) => (
        <div>
          <Text strong style={{ color: "#2B3A36" }}>
            {row.hoTen}
          </Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {row.email}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Số điện thoại",
      dataIndex: "soDienThoai",
      key: "soDienThoai",
      render: (phone: string | null) => phone || "—",
    },
    {
      title: "Tổng buổi còn lại",
      dataIndex: "tongBuoiConLai",
      key: "tongBuoiConLai",
      render: (remaining: number) => (
        <Tag color={remaining > 0 ? "#3F6B5C" : "#8A8F98"}>
          {remaining} buổi
        </Tag>
      ),
    },
    {
      title: "Gói gần nhất / Hạn & Thanh toán",
      key: "latestPackage",
      render: (_, row) => {
        const latest = row.danhSachGoi?.[0];
        if (!latest) {
          return <Text type="secondary">Chưa có gói</Text>;
        }
        return (
          <div>
            <Text strong>{latest.tenKhoaHoc}</Text>
            <div>
              <Space size={4} wrap>
                <Tag
                  color={
                    latest.trangThaiThanhToan === "DA_THANH_TOAN"
                      ? "#3F8F5B"
                      : "#D89614"
                  }
                >
                  {latest.trangThaiThanhToan}
                </Tag>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Hạn: {latest.ngayHetHan ?? "—"}
                </Text>
              </Space>
            </div>
          </div>
        );
      },
    },
    {
      title: "Tài khoản",
      dataIndex: "trangThai",
      key: "trangThai",
      render: (active: boolean) => (
        <Tag color={active ? "#3F8F5B" : "#C8453B"}>
          {active ? "Hoạt động" : "Đã khóa"}
        </Tag>
      ),
    },
    {
      title: "Chi tiết gói",
      key: "actions",
      align: "right",
      render: (_, row) => (
        <Button
          size="small"
          icon={<EyeOutlined />}
          onClick={() => setSelectedStudent(row)}
        >
          Xem gói ({row.danhSachGoi?.length ?? 0})
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: "8px 4px" }}>
      <Flex
        align="center"
        justify="space-between"
        wrap="wrap"
        gap={12}
        style={{ width: "100%", marginBottom: 4 }}
      >
        <div>
          <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
            Tra Cứu & Tạo Tài Khoản Học Viên
          </Title>
          <Text style={{ color: "#5E6E69" }}>
            Tìm kiếm học viên theo tên, email hoặc SĐT; hoặc tạo tài khoản mới
            kèm mật khẩu tạm tại quầy
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleOpenCreate}
        >
          Tạo học viên tại quầy
        </Button>
      </Flex>

      <Card style={{ marginTop: 16, borderRadius: 12, borderColor: "#E4E1D8" }}>
        <Space wrap style={{ marginBottom: 16 }}>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Nhập tên, email hoặc SĐT..."
            style={{ width: 320 }}
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            onPressEnter={handleSearch}
          />
          <Button type="primary" onClick={handleSearch}>
            Tra cứu
          </Button>
          <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
            Làm mới
          </Button>
        </Space>

        {isError ? (
          <Alert
            type="error"
            showIcon
            message="Không tải được danh sách học viên"
          />
        ) : (
          <Table<LeTanHocVienResponse>
            rowKey="hocVienId"
            loading={isLoading}
            columns={columns}
            dataSource={data}
            pagination={{ pageSize: 10 }}
            locale={{
              emptyText: (
                <Empty description="Không tìm thấy học viên phù hợp" />
              ),
            }}
          />
        )}
      </Card>

      {/* Modal tạo học viên tại quầy */}
      <Modal
        title="Tạo Tài Khoản Học Viên Tại Quầy"
        open={isCreateOpen}
        onCancel={() => setIsCreateOpen(false)}
        onOk={() => form.submit()}
        okText="Tạo tài khoản"
        cancelText="Hủy"
        confirmLoading={createMutation.isPending}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateSubmit}
          style={{ marginTop: 12 }}
        >
          <Form.Item
            name="hoTen"
            label="Họ và tên"
            rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
          >
            <Input placeholder="VD: Nguyễn Thị Lan" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Vui lòng nhập email" },
              { type: "email", message: "Email không hợp lệ" },
            ]}
          >
            <Input placeholder="VD: lan.nguyen@example.com" />
          </Form.Item>

          <Form.Item name="soDienThoai" label="Số điện thoại">
            <Input placeholder="VD: 0912345678" />
          </Form.Item>

          <Form.Item
            name="matKhauTam"
            label="Mật khẩu tạm (để trống để tự sinh)"
            rules={[
              {
                min: 8,
                message: "Mật khẩu tạm phải có ít nhất 8 ký tự",
              },
            ]}
          >
            <Input.Password placeholder="Tối thiểu 8 ký tự (nếu bỏ trống hệ thống tự tạo)" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal thông tin mật khẩu tạm vừa tạo */}
      <Modal
        title="Thông Tin Tài Khoản Học Viên Mới"
        open={!!createdInfo}
        onCancel={() => setCreatedInfo(null)}
        footer={[
          <Button
            key="close"
            type="primary"
            onClick={() => setCreatedInfo(null)}
          >
            Đã bàn giao cho học viên
          </Button>,
        ]}
      >
        {createdInfo && (
          <Space direction="vertical" style={{ width: "100%" }} size="middle">
            <Alert
              type="success"
              showIcon
              message="Vui lòng cung cấp email và mật khẩu tạm này cho học viên để đăng nhập."
            />
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Họ tên">
                {createdInfo.hoTen}
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                <Text code>{createdInfo.email}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Số điện thoại">
                {createdInfo.soDienThoai || "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Mật khẩu tạm">
                <Space>
                  <Text strong code>
                    {createdInfo.matKhauTam}
                  </Text>
                  <Button
                    size="small"
                    icon={<CopyOutlined />}
                    onClick={() => handleCopyTempPass(createdInfo.matKhauTam)}
                  >
                    Sao chép
                  </Button>
                </Space>
              </Descriptions.Item>
            </Descriptions>
          </Space>
        )}
      </Modal>

      {/* Modal chi tiết gói học viên */}
      <Modal
        title={
          selectedStudent
            ? `Danh sách gói của ${selectedStudent.hoTen}`
            : "Chi tiết gói học viên"
        }
        open={!!selectedStudent}
        onCancel={() => setSelectedStudent(null)}
        width={720}
        footer={[
          <Button
            key="close"
            type="primary"
            onClick={() => setSelectedStudent(null)}
          >
            Đóng
          </Button>,
        ]}
      >
        {selectedStudent && (
          <>
            <Descriptions
              bordered
              column={2}
              size="small"
              style={{ marginBottom: 16 }}
            >
              <Descriptions.Item label="Email">
                {selectedStudent.email}
              </Descriptions.Item>
              <Descriptions.Item label="Số điện thoại">
                {selectedStudent.soDienThoai || "—"}
              </Descriptions.Item>
            </Descriptions>

            {selectedStudent.danhSachGoi.length === 0 ? (
              <Empty description="Học viên chưa đăng ký gói nào" />
            ) : (
              <Table
                rowKey="dangKyId"
                size="small"
                pagination={false}
                dataSource={selectedStudent.danhSachGoi}
                columns={[
                  {
                    title: "Gói / Khóa học",
                    dataIndex: "tenKhoaHoc",
                    key: "tenKhoaHoc",
                  },
                  {
                    title: "Buổi (Dùng/Tối đa)",
                    key: "sessions",
                    render: (_, g) =>
                      `${g.soBuoiDaDung} / ${g.soBuoiToiDa} (Còn ${g.soBuoiConLai})`,
                  },
                  {
                    title: "Hạn gói",
                    dataIndex: "ngayHetHan",
                    key: "ngayHetHan",
                    render: (d: string | null) => d || "—",
                  },
                  {
                    title: "Thanh toán",
                    dataIndex: "trangThaiThanhToan",
                    key: "trangThaiThanhToan",
                    render: (st: string) => (
                      <Tag
                        color={st === "DA_THANH_TOAN" ? "#3F8F5B" : "#D89614"}
                      >
                        {st}
                      </Tag>
                    ),
                  },
                  {
                    title: "Đăng ký",
                    dataIndex: "trangThaiDangKy",
                    key: "trangThaiDangKy",
                    render: (st: string) => <Tag>{st}</Tag>,
                  },
                ]}
              />
            )}
          </>
        )}
      </Modal>
    </div>
  );
};

export default ReceptionHocVienPage;
