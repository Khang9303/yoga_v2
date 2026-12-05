import React, { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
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
import { EditOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import {
  useAdminKhoaHocList,
  useCreateKhoaHoc,
  useUpdateKhoaHoc,
  useUpdateKhoaHocTrangThai,
} from "../../hooks/useAdminKhoaHoc";
import type {
  AdminKhoaHoc,
  AdminKhoaHocFormValues,
  LoaiKhoaHoc,
} from "../../types/adminKhoaHoc";

const { Title, Text } = Typography;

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

const formatVnd = (amount: number): string =>
  `${Number(amount || 0).toLocaleString("vi-VN")} đ`;

const AdminKhoaHocPage: React.FC = () => {
  const [form] = Form.useForm<AdminKhoaHocFormValues>();
  const [keyword, setKeyword] = useState<string>("");
  const [loaiFilter, setLoaiFilter] = useState<LoaiKhoaHoc | undefined>(
    undefined,
  );
  const [trangThaiFilter, setTrangThaiFilter] = useState<boolean | undefined>(
    undefined,
  );
  const [page, setPage] = useState<number>(0);
  const [size, setSize] = useState<number>(10);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingCourse, setEditingCourse] = useState<AdminKhoaHoc | null>(null);

  const { data, isLoading, isError } = useAdminKhoaHocList({
    keyword: keyword.trim() || undefined,
    loai: loaiFilter,
    trangThai: trangThaiFilter,
    page,
    size,
  });

  const createMutation = useCreateKhoaHoc();
  const updateMutation = useUpdateKhoaHoc();
  const statusMutation = useUpdateKhoaHocTrangThai();

  const openCreateModal = () => {
    setEditingCourse(null);
    form.resetFields();
    form.setFieldsValue({
      tenKhoaHoc: "",
      moTa: "",
      giaTien: 1200000,
      loaiKhoaHoc: "NHOM",
      tongSoBuoi: 12,
      thoiHanNgay: 45,
      trangThai: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (record: AdminKhoaHoc) => {
    setEditingCourse(record);
    form.setFieldsValue({
      tenKhoaHoc: record.tenKhoaHoc,
      moTa: record.moTa ?? "",
      giaTien: record.giaTien,
      loaiKhoaHoc: record.loaiKhoaHoc,
      tongSoBuoi: record.tongSoBuoi,
      thoiHanNgay: record.thoiHanNgay,
      trangThai: record.trangThai,
    });
    setIsModalOpen(true);
  };

  const handleSubmitModal = async () => {
    try {
      const rawValues = await form.validateFields();
      const payload: AdminKhoaHocFormValues = {
        ...rawValues,
        thoiHanNgay:
          rawValues.thoiHanNgay === undefined || rawValues.thoiHanNgay === null
            ? null
            : rawValues.thoiHanNgay,
      };

      if (editingCourse) {
        await updateMutation.mutateAsync({
          id: editingCourse.khoaHocId,
          values: payload,
        });
        message.success("Cập nhật khóa học thành công");
      } else {
        await createMutation.mutateAsync(payload);
        message.success("Thêm khóa học mới thành công");
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      if (isFormValidationError(err)) {
        return;
      }
      message.error(getApiErrorMessage(err, "Thao tác lưu khóa học thất bại"));
    }
  };

  const handleToggleSwitch = (record: AdminKhoaHoc, nextChecked: boolean) => {
    const actionLabel = nextChecked
      ? "hiện lại trên danh mục"
      : "ẩn khỏi danh mục (không xóa dữ liệu)";

    Modal.confirm({
      title: "Xác nhận đổi trạng thái khóa học",
      content: `Bạn có chắc muốn ${actionLabel} cho "${record.tenKhoaHoc}"?`,
      okText: "Xác nhận",
      cancelText: "Hủy",
      onOk: async () => {
        try {
          await statusMutation.mutateAsync({
            id: record.khoaHocId,
            trangThai: nextChecked,
          });
          message.success("Đã cập nhật trạng thái khóa học");
        } catch (err: unknown) {
          message.error(
            getApiErrorMessage(err, "Không thể cập nhật trạng thái khóa học"),
          );
        }
      },
    });
  };

  const columns: ColumnsType<AdminKhoaHoc> = [
    {
      title: "Mã",
      dataIndex: "khoaHocId",
      key: "khoaHocId",
      width: 70,
    },
    {
      title: "Tên khóa học / Gói tập",
      dataIndex: "tenKhoaHoc",
      key: "tenKhoaHoc",
      render: (val: string, record) => (
        <div>
          <Text strong style={{ color: "#2B3A36" }}>
            {val}
          </Text>
          {record.moTa && (
            <div style={{ fontSize: 12, color: "#5E6E69" }}>{record.moTa}</div>
          )}
        </div>
      ),
    },
    {
      title: "Loại",
      dataIndex: "loaiKhoaHoc",
      key: "loaiKhoaHoc",
      width: 120,
      render: (loai: LoaiKhoaHoc) =>
        loai === "1ON1" ? (
          <Tag
            style={{
              backgroundColor: "#D9885B",
              color: "#2B3A36",
              border: "none",
              fontWeight: 600,
            }}
          >
            1-on-1
          </Tag>
        ) : (
          <Tag color="#5B8E7D">Lớp nhóm</Tag>
        ),
    },
    {
      title: "Học phí",
      dataIndex: "giaTien",
      key: "giaTien",
      width: 140,
      render: (val: number) => (
        <Text strong style={{ color: "#3F6B5C" }}>
          {formatVnd(val)}
        </Text>
      ),
    },
    {
      title: "Số buổi",
      dataIndex: "tongSoBuoi",
      key: "tongSoBuoi",
      width: 100,
      render: (val: number) => `${val} buổi`,
    },
    {
      title: "Thời hạn",
      dataIndex: "thoiHanNgay",
      key: "thoiHanNgay",
      width: 125,
      render: (days: number | null) =>
        days && days > 0 ? `${days} ngày` : <Tag>Không hạn</Tag>,
    },
    {
      title: "Hiển thị",
      dataIndex: "trangThai",
      key: "trangThai",
      width: 165,
      render: (active: boolean, record) => (
        <Space>
          <Switch
            checked={active}
            loading={statusMutation.isPending}
            onChange={(checked) => handleToggleSwitch(record, checked)}
          />
          <Tag color={active ? "#3F8F5B" : "#8A8F98"}>
            {active ? "Hoạt động" : "Đã ẩn"}
          </Tag>
        </Space>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 105,
      align: "right",
      render: (_, record) => (
        <Button
          size="small"
          icon={<EditOutlined />}
          onClick={() => openEditModal(record)}
        >
          Sửa
        </Button>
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
            Quản Lý Khóa Học & Gói Tập
          </Title>
          <Text style={{ color: "#5E6E69" }}>
            Quản lý gói lớp nhóm (NHOM) và gói cá nhân (1ON1); ẩn bằng trạng
            thái, không xóa dữ liệu lịch sử
          </Text>
        </Col>
        <Col>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={openCreateModal}
          >
            Thêm khóa học
          </Button>
        </Col>
      </Row>

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Không thể tải danh sách khóa học"
          style={{ marginBottom: 16 }}
        />
      )}

      <Card style={{ borderColor: "#E4E1D8" }}>
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} md={9}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Tìm theo tên khóa học hoặc mô tả..."
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(0);
              }}
            />
          </Col>
          <Col xs={12} sm={6} md={5}>
            <Select<LoaiKhoaHoc | "ALL">
              style={{ width: "100%" }}
              value={loaiFilter ?? "ALL"}
              onChange={(val) => {
                setLoaiFilter(val === "ALL" ? undefined : val);
                setPage(0);
              }}
              options={[
                { label: "Tất cả loại", value: "ALL" },
                { label: "Lớp nhóm (NHOM)", value: "NHOM" },
                { label: "1-on-1 (1ON1)", value: "1ON1" },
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
                { label: "Đã ẩn", value: "false" },
              ]}
            />
          </Col>
        </Row>

        <Table<AdminKhoaHoc>
          rowKey="khoaHocId"
          loading={isLoading}
          columns={columns}
          dataSource={data?.content ?? []}
          scroll={{ x: 880 }}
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
        title={
          editingCourse ? "Cập nhật khóa học" : "Thêm khóa học / gói tập mới"
        }
        open={isModalOpen}
        onOk={handleSubmitModal}
        onCancel={() => setIsModalOpen(false)}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form<AdminKhoaHocFormValues>
          form={form}
          layout="vertical"
          style={{ marginTop: 12 }}
        >
          <Form.Item
            name="tenKhoaHoc"
            label="Tên khóa học / gói tập"
            rules={[
              { required: true, message: "Vui lòng nhập tên khóa học" },
              { max: 150, message: "Tối đa 150 ký tự" },
            ]}
          >
            <Input placeholder="VD: Hatha Yoga Cơ Bản - 12 Buổi" />
          </Form.Item>

          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="loaiKhoaHoc"
                label="Loại khóa học"
                rules={[
                  { required: true, message: "Vui lòng chọn loại khóa học" },
                ]}
              >
                <Select
                  options={[
                    { label: "Lớp nhóm (NHOM)", value: "NHOM" },
                    { label: "Yoga 1-on-1 (1ON1)", value: "1ON1" },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="giaTien"
                label="Giá tiền (VNĐ)"
                rules={[
                  { required: true, message: "Vui lòng nhập giá tiền" },
                  {
                    type: "number",
                    min: 0,
                    message: "Giá tiền không được âm",
                  },
                ]}
              >
                <InputNumber
                  min={0}
                  step={50000}
                  style={{ width: "100%" }}
                  formatter={(v) =>
                    `${v ?? 0}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                  }
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="tongSoBuoi"
                label="Tổng số buổi"
                rules={[
                  { required: true, message: "Vui lòng nhập tổng số buổi" },
                  {
                    type: "number",
                    min: 1,
                    message: "Tổng số buổi phải lớn hơn 0",
                  },
                ]}
              >
                <InputNumber min={1} max={365} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="thoiHanNgay"
                label="Thời hạn (ngày, bỏ trống = không hạn)"
                rules={[
                  {
                    type: "number",
                    min: 1,
                    message: "Thời hạn phải lớn hơn 0",
                  },
                ]}
              >
                <InputNumber
                  min={1}
                  max={1095}
                  placeholder="Không giới hạn"
                  style={{ width: "100%" }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="moTa" label="Mô tả chi tiết">
            <Input.TextArea
              rows={3}
              placeholder="Nội dung lộ trình, đối tượng phù hợp, lưu ý tập luyện..."
            />
          </Form.Item>

          <Form.Item
            name="trangThai"
            label="Trạng thái hiển thị"
            valuePropName="checked"
          >
            <Switch checkedChildren="Hoạt động" unCheckedChildren="Đã ẩn" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminKhoaHocPage;
