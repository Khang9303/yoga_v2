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
  useAdminPhongTapList,
  useCreatePhongTap,
  useUpdatePhongTap,
  useUpdatePhongTapTrangThai,
} from "../../hooks/useAdminPhongTap";
import type {
  AdminPhongTap,
  AdminPhongTapFormValues,
} from "../../types/adminPhongTap";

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

const AdminPhongTapPage: React.FC = () => {
  const [form] = Form.useForm<AdminPhongTapFormValues>();
  const [keyword, setKeyword] = useState<string>("");
  const [trangThaiFilter, setTrangThaiFilter] = useState<boolean | undefined>(
    undefined,
  );
  const [page, setPage] = useState<number>(0);
  const [size, setSize] = useState<number>(10);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingRoom, setEditingRoom] = useState<AdminPhongTap | null>(null);
  const [lastWarning, setLastWarning] = useState<string | null>(null);

  const { data, isLoading, isError } = useAdminPhongTapList({
    keyword: keyword.trim() || undefined,
    trangThai: trangThaiFilter,
    page,
    size,
  });

  const createMutation = useCreatePhongTap();
  const updateMutation = useUpdatePhongTap();
  const statusMutation = useUpdatePhongTapTrangThai();

  const openCreateModal = () => {
    setEditingRoom(null);
    form.resetFields();
    form.setFieldsValue({
      tenPhong: "",
      sucChua: 15,
      moTa: "",
      trangThai: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (record: AdminPhongTap) => {
    setEditingRoom(record);
    form.setFieldsValue({
      tenPhong: record.tenPhong,
      sucChua: record.sucChua,
      moTa: record.moTa ?? "",
      trangThai: record.trangThai,
    });
    setIsModalOpen(true);
  };

  const handleSubmitModal = async () => {
    try {
      const values = await form.validateFields();
      if (editingRoom) {
        const updated = await updateMutation.mutateAsync({
          id: editingRoom.phongId,
          values,
        });
        message.success("Cập nhật phòng tập thành công");
        if (updated.canhBao) {
          setLastWarning(updated.canhBao);
        }
      } else {
        await createMutation.mutateAsync(values);
        message.success("Thêm phòng tập mới thành công");
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      if (isFormValidationError(err)) {
        return;
      }
      message.error(getApiErrorMessage(err, "Thao tác lưu phòng tập thất bại"));
    }
  };

  const handleToggleSwitch = (record: AdminPhongTap, nextChecked: boolean) => {
    const nextLabel = nextChecked ? "Sẵn sàng hoạt động" : "Bảo trì";
    const warningNote =
      !nextChecked && record.soBuoiHocSapToi > 0
        ? ` Cảnh báo: Phòng đang có ${record.soBuoiHocSapToi} buổi học sắp tới chưa hủy.`
        : "";

    Modal.confirm({
      title: "Xác nhận đổi trạng thái phòng tập",
      content: `Bạn có chắc muốn chuyển "${record.tenPhong}" sang trạng thái "${nextLabel}"?${warningNote}`,
      okText: "Xác nhận",
      cancelText: "Hủy",
      onOk: async () => {
        try {
          const res = await statusMutation.mutateAsync({
            id: record.phongId,
            trangThai: nextChecked,
          });
          message.success("Đã cập nhật trạng thái phòng tập");
          if (res.canhBao) {
            setLastWarning(res.canhBao);
          }
        } catch (err: unknown) {
          message.error(
            getApiErrorMessage(err, "Không thể đổi trạng thái phòng tập"),
          );
        }
      },
    });
  };

  const columns: ColumnsType<AdminPhongTap> = [
    {
      title: "Mã",
      dataIndex: "phongId",
      key: "phongId",
      width: 70,
    },
    {
      title: "Tên phòng tập",
      dataIndex: "tenPhong",
      key: "tenPhong",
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
      title: "Sức chứa",
      dataIndex: "sucChua",
      key: "sucChua",
      width: 120,
      render: (val: number) => <Text>{val} học viên</Text>,
    },
    {
      title: "Buổi sắp tới",
      dataIndex: "soBuoiHocSapToi",
      key: "soBuoiHocSapToi",
      width: 130,
      render: (count: number) => (
        <Tag color={count > 0 ? "#3A7CA5" : "default"}>{count} buổi</Tag>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "trangThai",
      key: "trangThai",
      width: 170,
      render: (active: boolean, record) => (
        <Space>
          <Switch
            checked={active}
            loading={statusMutation.isPending}
            onChange={(checked) => handleToggleSwitch(record, checked)}
          />
          <Tag color={active ? "#3F8F5B" : "#C8453B"}>
            {active ? "Sẵn sàng" : "Bảo trì"}
          </Tag>
        </Space>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 110,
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
            Quản Lý Phòng Tập
          </Title>
          <Text style={{ color: "#5E6E69" }}>
            Thêm mới, cập nhật sức chứa và chuyển trạng thái sẵn sàng / bảo trì
          </Text>
        </Col>
        <Col>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={openCreateModal}
          >
            Thêm phòng tập
          </Button>
        </Col>
      </Row>

      {lastWarning && (
        <Alert
          type="warning"
          showIcon
          closable
          onClose={() => setLastWarning(null)}
          message="Cảnh báo lịch sử dụng phòng"
          description={lastWarning}
          style={{ marginBottom: 16 }}
        />
      )}

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Không thể tải danh sách phòng tập"
          style={{ marginBottom: 16 }}
        />
      )}

      <Card style={{ borderColor: "#E4E1D8" }}>
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={14} md={10}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Tìm theo tên phòng hoặc mô tả..."
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(0);
              }}
            />
          </Col>
          <Col xs={24} sm={10} md={6}>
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
                { label: "Sẵn sàng", value: "true" },
                { label: "Bảo trì", value: "false" },
              ]}
            />
          </Col>
        </Row>

        <Table<AdminPhongTap>
          rowKey="phongId"
          loading={isLoading}
          columns={columns}
          dataSource={data?.content ?? []}
          scroll={{ x: 760 }}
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
        title={editingRoom ? "Cập nhật phòng tập" : "Thêm phòng tập mới"}
        open={isModalOpen}
        onOk={handleSubmitModal}
        onCancel={() => setIsModalOpen(false)}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form<AdminPhongTapFormValues>
          form={form}
          layout="vertical"
          style={{ marginTop: 12 }}
        >
          <Form.Item
            name="tenPhong"
            label="Tên phòng tập"
            rules={[
              { required: true, message: "Vui lòng nhập tên phòng tập" },
              { max: 100, message: "Tối đa 100 ký tự" },
            ]}
          >
            <Input placeholder="VD: Phòng Sen Trắng (Tầng 1)" />
          </Form.Item>

          <Form.Item
            name="sucChua"
            label="Sức chứa (số học viên tối đa)"
            rules={[
              { required: true, message: "Vui lòng nhập sức chứa" },
              {
                type: "number",
                min: 1,
                message: "Sức chứa phải lớn hơn 0",
              },
            ]}
          >
            <InputNumber min={1} max={500} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item
            name="moTa"
            label="Mô tả"
            rules={[{ max: 255, message: "Tối đa 255 ký tự" }]}
          >
            <Input.TextArea
              rows={3}
              placeholder="Mô tả diện tích, ánh sáng, dụng cụ hỗ trợ..."
            />
          </Form.Item>

          <Form.Item
            name="trangThai"
            label="Trạng thái hoạt động"
            valuePropName="checked"
          >
            <Switch checkedChildren="Sẵn sàng" unCheckedChildren="Bảo trì" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminPhongTapPage;
