import React, { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Form,
  Input,
  message,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  EyeOutlined,
  MailOutlined,
  ReloadOutlined,
  SearchOutlined,
  SendOutlined,
} from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { adminNguoiDungApi } from "../../api/adminNguoiDungApi";
import { adminLichApi } from "../../api/adminLichApi";
import {
  useAdminEmailList,
  useRetryAdminEmail,
  useSendAdminEmail,
} from "../../hooks/useAdminEmail";
import type {
  GuiThongBaoEmailPayload,
  ThongBaoEmailItem,
} from "../../types/adminEmail";

const { Title, Text, Paragraph } = Typography;

const STATUS_TAG: Record<string, { label: string; color: string }> = {
  DA_GUI: { label: "Đã gửi", color: "success" },
  CHO_GUI: { label: "Chờ gửi", color: "warning" },
  THAT_BAI: { label: "Thất bại", color: "error" },
};

const LOAI_THONG_BAO_OPTIONS = [
  { label: "Thông báo chung (THONG_BAO_CHUNG)", value: "THONG_BAO_CHUNG" },
  { label: "Nhắc lịch học (NHAC_LICH)", value: "NHAC_LICH" },
  {
    label: "Xác nhận thanh toán (XAC_NHAN_THANH_TOAN)",
    value: "XAC_NHAN_THANH_TOAN",
  },
  { label: "Cảnh báo (CANH_BAO)", value: "CANH_BAO" },
];

const formatDateTime = (raw?: string | null): string => {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getApiErr = (err: unknown, fallback: string): string => {
  if (typeof err === "object" && err !== null && "response" in err) {
    const resp = (err as { response?: { data?: { message?: unknown } } })
      .response;
    if (typeof resp?.data?.message === "string" && resp.data.message) {
      return resp.data.message;
    }
  }
  return fallback;
};

const AdminEmailPage: React.FC = () => {
  const [form] = Form.useForm<GuiThongBaoEmailPayload>();

  const [trangThai, setTrangThai] = useState<string | undefined>(undefined);
  const [loaiThongBao, setLoaiThongBao] = useState<string>("");
  const [keyword, setKeyword] = useState<string>("");
  const [page, setPage] = useState<number>(0);
  const [size, setSize] = useState<number>(10);

  const [detailItem, setDetailItem] = useState<ThongBaoEmailItem | null>(null);
  const [isSendModalOpen, setIsSendModalOpen] = useState<boolean>(false);

  const { data, isLoading, isError, refetch } = useAdminEmailList({
    trangThai,
    loaiThongBao: loaiThongBao.trim() || undefined,
    keyword: keyword.trim() || undefined,
    page,
    size,
  });

  const nguoiDungQuery = useQuery({
    queryKey: ["admin-email-recipient-users"],
    queryFn: () => adminNguoiDungApi.getList({ page: 0, size: 100 }),
    enabled: isSendModalOpen,
  });

  const lichQuery = useQuery({
    queryKey: ["admin-email-sessions"],
    queryFn: () => adminLichApi.getLichAdmin({}),
    enabled: isSendModalOpen,
  });

  const sendMutation = useSendAdminEmail();
  const retryMutation = useRetryAdminEmail();

  const userOptions = (nguoiDungQuery.data?.content ?? []).map((u) => ({
    value: u.nguoiDungId,
    email: u.email,
    label: `${u.hoTen} — ${u.email}`,
    searchText:
      `${u.hoTen} ${u.email} ${u.soDienThoai ?? ""} ${u.nguoiDungId}`.toLowerCase(),
  }));

  const sessionOptions = (lichQuery.data ?? []).map((s) => {
    const raw = s as unknown as {
      buoiHocId?: number;
      id?: number;
      tenLop?: string;
      tenKhoaHoc?: string;
      ngayHoc?: string;
      gioBatDau?: string;
    };
    const id = raw.buoiHocId ?? raw.id ?? 0;
    const title = raw.tenLop || raw.tenKhoaHoc || `Buổi #${id}`;
    const timePart = [raw.ngayHoc, raw.gioBatDau].filter(Boolean).join(" ");
    return {
      value: id,
      label: timePart ? `#${id} — ${title} (${timePart})` : `#${id} — ${title}`,
      searchText: `${id} ${title} ${timePart}`.toLowerCase(),
    };
  });

  const handleOpenSend = () => {
    form.resetFields();
    form.setFieldsValue({
      nguoiNhanId: undefined,
      buoiHocId: null,
      loaiThongBao: "THONG_BAO_CHUNG",
      tieuDe: "",
      noiDung: "",
      emailNhan: "",
    });
    setIsSendModalOpen(true);
  };

  const handleSelectUser = (userId: number) => {
    const found = userOptions.find((item) => item.value === userId);
    if (found?.email) {
      form.setFieldValue("emailNhan", found.email);
    }
  };

  const handleSendSubmit = async () => {
    try {
      const values = await form.validateFields();
      const created = await sendMutation.mutateAsync({
        ...values,
        buoiHocId: values.buoiHocId ?? null,
      });
      if (created.trangThai === "DA_GUI") {
        message.success("Đã gửi thông báo email thành công");
      } else {
        message.warning(
          `Đã lưu nhật ký nhưng gửi chưa thành công (${created.loiGui || created.trangThai})`,
        );
      }
      setIsSendModalOpen(false);
    } catch (err: unknown) {
      if (typeof err === "object" && err !== null && "errorFields" in err) {
        return;
      }
      message.error(getApiErr(err, "Không thể gửi thông báo email"));
    }
  };

  const handleRetry = async (record: ThongBaoEmailItem) => {
    try {
      const updated = await retryMutation.mutateAsync(record.thongBaoId);
      if (updated.trangThai === "DA_GUI") {
        message.success(`Đã gửi lại thành công tới ${updated.emailNhan}`);
      } else {
        message.warning(
          `Gửi lại lần #${updated.soLanThu} thất bại: ${updated.loiGui || "Kiểm tra cấu hình mail"}`,
        );
      }
      if (detailItem?.thongBaoId === updated.thongBaoId) {
        setDetailItem(updated);
      }
    } catch (err: unknown) {
      message.error(getApiErr(err, "Không thể gửi lại email"));
    }
  };

  const columns: ColumnsType<ThongBaoEmailItem> = [
    {
      title: "Mã",
      dataIndex: "thongBaoId",
      key: "thongBaoId",
      width: 68,
    },
    {
      title: "Người nhận & Email",
      key: "recipient",
      render: (_, row) => (
        <div>
          <strong>{row.emailNhan}</strong>
          <div style={{ fontSize: 12, color: "#5E6E69" }}>
            {row.tenNguoiNhan || `ID #${row.nguoiNhanId ?? "—"}`}
          </div>
        </div>
      ),
    },
    {
      title: "Loại & Tiêu đề",
      key: "subject",
      render: (_, row) => (
        <div>
          <Tag style={{ marginBottom: 4 }}>{row.loaiThongBao}</Tag>
          <div>
            <Text strong style={{ color: "#2B3A36" }}>
              {row.tieuDe}
            </Text>
          </div>
          {row.loiGui && (
            <div style={{ fontSize: 12, color: "#C8453B" }}>
              Lỗi: {row.loiGui}
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "trangThai",
      key: "trangThai",
      width: 120,
      render: (st: string) => {
        const meta = STATUS_TAG[st] ?? { label: st, color: "default" };
        return <Tag color={meta.color}>{meta.label}</Tag>;
      },
    },
    {
      title: "Số lần thử",
      dataIndex: "soLanThu",
      key: "soLanThu",
      width: 100,
      align: "center",
    },
    {
      title: "Ngày tạo / Gửi",
      key: "time",
      width: 170,
      render: (_, row) => (
        <div style={{ fontSize: 12, color: "#5E6E69" }}>
          <div>Tạo: {formatDateTime(row.ngayTao)}</div>
          <div>Gửi: {formatDateTime(row.thoiGianGui)}</div>
        </div>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 185,
      align: "right",
      render: (_, row) => (
        <Space>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => setDetailItem(row)}
          >
            Chi tiết
          </Button>
          {row.trangThai !== "DA_GUI" && (
            <Button
              size="small"
              type="primary"
              icon={<SendOutlined />}
              loading={retryMutation.isPending}
              onClick={() => handleRetry(row)}
            >
              Gửi lại
            </Button>
          )}
        </Space>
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
            Nhật Ký Gửi Email (AD.9)
          </Title>
          <Text style={{ color: "#5E6E69" }}>
            Theo dõi trạng thái gửi email, kiểm tra lỗi gửi thất bại, thử gửi
            lại và gửi thông báo
          </Text>
        </Col>
        <Col>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
              Làm mới
            </Button>
            <Button
              type="primary"
              icon={<MailOutlined />}
              onClick={handleOpenSend}
            >
              Gửi thông báo
            </Button>
          </Space>
        </Col>
      </Row>

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Không thể tải danh sách nhật ký email"
          style={{ marginBottom: 16 }}
        />
      )}

      <Card style={{ borderColor: "#E4E1D8", borderRadius: 10 }}>
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} md={8}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Tìm theo email, tiêu đề hoặc người nhận..."
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(0);
              }}
            />
          </Col>
          <Col xs={12} sm={6} md={6}>
            <Select<string>
              allowClear
              placeholder="Trạng thái gửi"
              style={{ width: "100%" }}
              value={trangThai}
              onChange={(val) => {
                setTrangThai(val);
                setPage(0);
              }}
              options={[
                { label: "Đã gửi", value: "DA_GUI" },
                { label: "Chờ gửi", value: "CHO_GUI" },
                { label: "Thất bại", value: "THAT_BAI" },
              ]}
            />
          </Col>
          <Col xs={12} sm={6} md={6}>
            <Input
              allowClear
              placeholder="Lọc loại thông báo..."
              value={loaiThongBao}
              onChange={(e) => {
                setLoaiThongBao(e.target.value);
                setPage(0);
              }}
            />
          </Col>
        </Row>

        <Table<ThongBaoEmailItem>
          rowKey="thongBaoId"
          loading={isLoading}
          columns={columns}
          dataSource={data?.content ?? []}
          scroll={{ x: 1050 }}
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
          detailItem
            ? `Chi tiết thông báo email #${detailItem.thongBaoId}`
            : "Chi tiết thông báo email"
        }
        width={640}
        open={!!detailItem}
        onCancel={() => setDetailItem(null)}
        footer={
          detailItem ? (
            <Space>
              {detailItem.trangThai !== "DA_GUI" && (
                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  loading={retryMutation.isPending}
                  onClick={() => handleRetry(detailItem)}
                >
                  Gửi lại
                </Button>
              )}
              <Button onClick={() => setDetailItem(null)}>Đóng</Button>
            </Space>
          ) : null
        }
      >
        {detailItem && (
          <Descriptions
            column={1}
            bordered
            size="small"
            style={{ marginTop: 12 }}
            labelStyle={{ width: 145, fontWeight: 500 }}
          >
            <Descriptions.Item label="Người nhận">
              {detailItem.tenNguoiNhan || "—"} ({detailItem.emailNhan})
            </Descriptions.Item>
            <Descriptions.Item label="Loại thông báo">
              <Tag>{detailItem.loaiThongBao}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái">
              <Tag color={STATUS_TAG[detailItem.trangThai]?.color ?? "default"}>
                {STATUS_TAG[detailItem.trangThai]?.label ??
                  detailItem.trangThai}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Số lần thử">
              {detailItem.soLanThu}
            </Descriptions.Item>
            <Descriptions.Item label="Tiêu đề">
              <strong>{detailItem.tieuDe}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Nội dung">
              <Paragraph style={{ marginBottom: 0, whiteSpace: "pre-wrap" }}>
                {detailItem.noiDung}
              </Paragraph>
            </Descriptions.Item>
            {detailItem.loiGui && (
              <Descriptions.Item label="Chi tiết lỗi">
                <Text type="danger">{detailItem.loiGui}</Text>
              </Descriptions.Item>
            )}
            <Descriptions.Item label="Ngày tạo">
              {formatDateTime(detailItem.ngayTao)}
            </Descriptions.Item>
            <Descriptions.Item label="Thời gian gửi">
              {formatDateTime(detailItem.thoiGianGui)}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      <Modal
        title="Gửi thông báo email"
        open={isSendModalOpen}
        onOk={handleSendSubmit}
        onCancel={() => setIsSendModalOpen(false)}
        confirmLoading={sendMutation.isPending}
        okText="Gửi email"
        cancelText="Hủy"
      >
        <Form<GuiThongBaoEmailPayload>
          form={form}
          layout="vertical"
          style={{ marginTop: 12 }}
        >
          <Form.Item
            name="nguoiNhanId"
            label="Người nhận (tài khoản hệ thống)"
            rules={[{ required: true, message: "Vui lòng chọn người nhận" }]}
          >
            <Select
              showSearch
              placeholder="Tìm và chọn người nhận..."
              loading={nguoiDungQuery.isLoading}
              options={userOptions}
              onChange={handleSelectUser}
              filterOption={(input, option) =>
                (option?.searchText ?? "").includes(input.trim().toLowerCase())
              }
            />
          </Form.Item>

          <Form.Item
            name="emailNhan"
            label="Email nhận"
            rules={[
              { required: true, message: "Vui lòng nhập email nhận" },
              { type: "email", message: "Email không hợp lệ" },
            ]}
          >
            <Input placeholder="Tự điền theo người nhận hoặc nhập email khác..." />
          </Form.Item>

          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item name="buoiHocId" label="Buổi học liên quan (tùy chọn)">
                <Select
                  allowClear
                  showSearch
                  placeholder="Chọn buổi học nếu có..."
                  loading={lichQuery.isLoading}
                  options={sessionOptions}
                  filterOption={(input, option) =>
                    (option?.searchText ?? "").includes(
                      input.trim().toLowerCase(),
                    )
                  }
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="loaiThongBao"
                label="Loại thông báo"
                rules={[
                  {
                    required: true,
                    message: "Vui lòng chọn hoặc nhập loại thông báo",
                  },
                ]}
              >
                <Select
                  showSearch
                  options={LOAI_THONG_BAO_OPTIONS}
                  placeholder="Chọn loại thông báo..."
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="tieuDe"
            label="Tiêu đề"
            rules={[{ required: true, message: "Vui lòng nhập tiêu đề" }]}
          >
            <Input placeholder="Nhập tiêu đề email" />
          </Form.Item>

          <Form.Item
            name="noiDung"
            label="Nội dung"
            rules={[{ required: true, message: "Vui lòng nhập nội dung" }]}
          >
            <Input.TextArea rows={4} placeholder="Nhập nội dung thông báo..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminEmailPage;
