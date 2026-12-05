import React, { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  message,
  Modal,
  Row,
  Select,
  Space,
  Switch,
  Tag,
  Typography,
} from "antd";
import {
  ClockCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import {
  useAdminGioLamViecList,
  useCreateGioLamViec,
  useDeleteGioLamViec,
  useUpdateGioLamViec,
  useUpdateGioLamViecTrangThai,
} from "../../hooks/useAdminGioLamViec";
import type {
  AdminGioLamViec,
  AdminGioLamViecFormValues,
} from "../../types/adminGioLamViec";

const { Text } = Typography;

interface AdminGioLamViecDrawerProps {
  hlvId: number | null;
  tenHlv: string;
  open: boolean;
  onClose: () => void;
}

const THU_OPTIONS: { value: number; label: string }[] = [
  { value: 2, label: "Thứ 2" },
  { value: 3, label: "Thứ 3" },
  { value: 4, label: "Thứ 4" },
  { value: 5, label: "Thứ 5" },
  { value: 6, label: "Thứ 6" },
  { value: 7, label: "Thứ 7" },
  { value: 8, label: "Chủ nhật" },
];

const THU_LABEL_MAP: Record<number, string> = {
  2: "Thứ 2",
  3: "Thứ 3",
  4: "Thứ 4",
  5: "Thứ 5",
  6: "Thứ 6",
  7: "Thứ 7",
  8: "Chủ nhật",
};

const formatHhMm = (raw: string | undefined): string => {
  if (!raw) return "";
  return raw.slice(0, 5);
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

const AdminGioLamViecContent: React.FC<{
  hlvId: number;
  tenHlv: string;
}> = ({ hlvId, tenHlv }) => {
  const [form] = Form.useForm<AdminGioLamViecFormValues>();
  const [selectedThuTab, setSelectedThuTab] = useState<number | "ALL">("ALL");
  const [isSlotModalOpen, setIsSlotModalOpen] = useState<boolean>(false);
  const [editingSlot, setEditingSlot] = useState<AdminGioLamViec | null>(null);

  const {
    data: slots = [],
    isLoading,
    isError,
  } = useAdminGioLamViecList(hlvId);
  const createMutation = useCreateGioLamViec(hlvId);
  const updateMutation = useUpdateGioLamViec(hlvId);
  const statusMutation = useUpdateGioLamViecTrangThai(hlvId);
  const deleteMutation = useDeleteGioLamViec(hlvId);

  const openAddModal = (defaultThu?: number) => {
    setEditingSlot(null);
    form.resetFields();
    form.setFieldsValue({
      thu: defaultThu ?? (selectedThuTab === "ALL" ? 2 : selectedThuTab),
      gioBatDau: "08:00",
      gioKetThuc: "10:00",
      trangThai: true,
    });
    setIsSlotModalOpen(true);
  };

  const openEditModal = (slot: AdminGioLamViec) => {
    setEditingSlot(slot);
    form.resetFields();
    form.setFieldsValue({
      thu: slot.thu,
      gioBatDau: formatHhMm(slot.gioBatDau),
      gioKetThuc: formatHhMm(slot.gioKetThuc),
      trangThai: slot.trangThai,
    });
    setIsSlotModalOpen(true);
  };

  const handleSaveSlot = async () => {
    try {
      const values = await form.validateFields();
      if (values.gioKetThuc <= values.gioBatDau) {
        message.error("Giờ kết thúc phải lớn hơn giờ bắt đầu");
        return;
      }

      if (editingSlot) {
        await updateMutation.mutateAsync({
          ranhId: editingSlot.ranhId,
          payload: values,
        });
        message.success("Cập nhật khung giờ làm việc thành công");
      } else {
        await createMutation.mutateAsync(values);
        message.success("Thêm khung giờ làm việc thành công");
      }
      setIsSlotModalOpen(false);
    } catch (err: unknown) {
      if (isFormValidationError(err)) return;
      message.error(
        getApiErrorMessage(err, "Không thể lưu khung giờ làm việc"),
      );
    }
  };

  const handleToggleSlotStatus = (slot: AdminGioLamViec, checked: boolean) => {
    statusMutation.mutate(
      { ranhId: slot.ranhId, trangThai: checked },
      {
        onSuccess: () => message.success("Đã cập nhật trạng thái khung giờ"),
        onError: (err: unknown) =>
          message.error(
            getApiErrorMessage(err, "Không thể đổi trạng thái khung giờ"),
          ),
      },
    );
  };

  const handleDeleteSlot = (slot: AdminGioLamViec) => {
    Modal.confirm({
      title: "Xóa khung giờ làm việc",
      centered: true,
      content: `Xóa khung giờ ${formatHhMm(slot.gioBatDau)} - ${formatHhMm(
        slot.gioKetThuc,
      )} (${THU_LABEL_MAP[slot.thu] ?? `Thứ ${slot.thu}`}) của ${tenHlv}?`,
      okText: "Xóa",
      okButtonProps: { danger: true },
      cancelText: "Hủy",
      onOk: async () => {
        try {
          await deleteMutation.mutateAsync(slot.ranhId);
          message.success("Đã xóa khung giờ làm việc");
        } catch (err: unknown) {
          message.error(
            getApiErrorMessage(err, "Không thể xóa khung giờ làm việc"),
          );
        }
      },
    });
  };

  const visibleDays =
    selectedThuTab === "ALL"
      ? THU_OPTIONS.map((o) => o.value)
      : [selectedThuTab];

  return (
    <div>
      <Row
        justify="space-between"
        align="middle"
        gutter={[8, 8]}
        style={{ marginBottom: 12 }}
      >
        <Col>
          <Text style={{ color: "#5E6E69", fontSize: 13 }}>
            HLV: <Text strong>{tenHlv}</Text> (#{hlvId})
          </Text>
        </Col>
        <Col>
          <Button
            type="primary"
            size="small"
            icon={<PlusOutlined />}
            onClick={() => openAddModal()}
          >
            Thêm khung giờ
          </Button>
        </Col>
      </Row>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 6,
          marginBottom: 14,
        }}
      >
        <Button
          size="small"
          type={selectedThuTab === "ALL" ? "primary" : "default"}
          onClick={() => setSelectedThuTab("ALL")}
        >
          Tất cả các thứ
        </Button>
        {THU_OPTIONS.map((opt) => (
          <Button
            key={opt.value}
            size="small"
            type={selectedThuTab === opt.value ? "primary" : "default"}
            onClick={() => setSelectedThuTab(opt.value)}
          >
            {opt.label}
          </Button>
        ))}
      </div>

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Không thể tải danh sách giờ làm việc của HLV"
          style={{ marginBottom: 12 }}
        />
      )}

      {isLoading ? (
        <Card loading />
      ) : (
        <div
          style={{
            maxHeight: "60vh",
            overflowY: "auto",
            paddingRight: 4,
          }}
        >
          <Space direction="vertical" size={10} style={{ width: "100%" }}>
            {visibleDays.map((thuValue) => {
              const daySlots = slots.filter((s) => s.thu === thuValue);
              return (
                <Card
                  key={thuValue}
                  size="small"
                  style={{ borderColor: "#E4E1D8" }}
                  title={
                    <Space>
                      <ClockCircleOutlined style={{ color: "#3F6B5C" }} />
                      <Text strong style={{ color: "#2B3A36" }}>
                        {THU_LABEL_MAP[thuValue]}
                      </Text>
                      <Tag>{daySlots.length} ca</Tag>
                    </Space>
                  }
                  extra={
                    <Button
                      type="link"
                      size="small"
                      icon={<PlusOutlined />}
                      onClick={() => openAddModal(thuValue)}
                    >
                      Thêm
                    </Button>
                  }
                >
                  {daySlots.length === 0 ? (
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description="Chưa cấu hình khung giờ"
                      style={{ margin: "4px 0" }}
                    />
                  ) : (
                    <Space
                      direction="vertical"
                      size={8}
                      style={{ width: "100%" }}
                    >
                      {daySlots.map((slot) => (
                        <div
                          key={slot.ranhId}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "8px 10px",
                            backgroundColor: "#F7F5F0",
                            borderRadius: 8,
                            gap: 8,
                          }}
                        >
                          <Space wrap>
                            <Text strong style={{ color: "#2B3A36" }}>
                              {formatHhMm(slot.gioBatDau)} –{" "}
                              {formatHhMm(slot.gioKetThuc)}
                            </Text>
                            <Tag color={slot.trangThai ? "#3F8F5B" : "#8A8F98"}>
                              {slot.trangThai ? "Áp dụng" : "Tạm tắt"}
                            </Tag>
                          </Space>

                          <Space size={6}>
                            <Switch
                              size="small"
                              checked={slot.trangThai}
                              loading={statusMutation.isPending}
                              onChange={(checked) =>
                                handleToggleSlotStatus(slot, checked)
                              }
                            />
                            <Button
                              size="small"
                              icon={<EditOutlined />}
                              onClick={() => openEditModal(slot)}
                            />
                            <Button
                              size="small"
                              danger
                              icon={<DeleteOutlined />}
                              loading={deleteMutation.isPending}
                              onClick={() => handleDeleteSlot(slot)}
                            />
                          </Space>
                        </div>
                      ))}
                    </Space>
                  )}
                </Card>
              );
            })}
          </Space>
        </div>
      )}

      <Modal
        title={
          editingSlot
            ? "Cập nhật khung giờ làm việc"
            : "Thêm khung giờ làm việc HLV"
        }
        centered
        open={isSlotModalOpen}
        onOk={handleSaveSlot}
        onCancel={() => setIsSlotModalOpen(false)}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form<AdminGioLamViecFormValues>
          form={form}
          layout="vertical"
          style={{ marginTop: 12 }}
        >
          <Form.Item
            name="thu"
            label="Thứ trong tuần"
            rules={[{ required: true, message: "Vui lòng chọn thứ" }]}
          >
            <Select options={THU_OPTIONS} />
          </Form.Item>

          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="gioBatDau"
                label="Giờ bắt đầu (HH:mm)"
                rules={[
                  { required: true, message: "Nhập giờ bắt đầu" },
                  {
                    pattern: /^([01]\d|2[0-3]):[0-5]\d$/,
                    message: "Định dạng HH:mm (VD: 08:00)",
                  },
                ]}
              >
                <Input placeholder="08:00" maxLength={5} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="gioKetThuc"
                label="Giờ kết thúc (HH:mm)"
                rules={[
                  { required: true, message: "Nhập giờ kết thúc" },
                  {
                    pattern: /^([01]\d|2[0-3]):[0-5]\d$/,
                    message: "Định dạng HH:mm (VD: 10:30)",
                  },
                ]}
              >
                <Input placeholder="10:30" maxLength={5} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="trangThai"
            label="Trạng thái"
            valuePropName="checked"
          >
            <Switch checkedChildren="Áp dụng" unCheckedChildren="Tạm tắt" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

const AdminGioLamViecDrawer: React.FC<AdminGioLamViecDrawerProps> = ({
  hlvId,
  tenHlv,
  open,
  onClose,
}) => {
  return (
    <Modal
      title="Giờ làm việc định kỳ của HLV"
      width={680}
      centered
      open={open && !!hlvId}
      onCancel={onClose}
      footer={
        <Button type="primary" onClick={onClose}>
          Đóng
        </Button>
      }
    >
      {open && hlvId ? (
        <AdminGioLamViecContent hlvId={hlvId} tenHlv={tenHlv} />
      ) : null}
    </Modal>
  );
};

export default AdminGioLamViecDrawer;
