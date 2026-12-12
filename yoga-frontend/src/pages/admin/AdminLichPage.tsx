import React, { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Divider,
  Empty,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Tag,
  TimePicker,
  Typography,
  message,
} from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import axiosClient from "../../api/axiosClient";
import { ScheduleCalendarView } from "../../components/ScheduleCalendarView";
import { useAdminLich, useDieuChinhBuoiHoc } from "../../hooks/useAdminLich";
import type { LichBuoiHocItem } from "../../types/adminLich";
import type { AdminNguoiDung } from "../../types/adminNguoiDung";
import type { PageResponse } from "../../types/adminPhongTap";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

interface OptionItem {
  value: number;
  label: string;
}

interface AdjustFormValues {
  hlvId?: number;
  phongId?: number;
  ngayHoc?: Dayjs;
  gioBatDau?: Dayjs;
  gioKetThuc?: Dayjs;
  trangThai?: string;
  ghiChu?: string;
}

const TRANG_THAI_BUOI_LABEL: Record<string, { text: string; color: string }> = {
  SAP_TOI: { text: "Sắp tới", color: "#3A7CA5" },
  DANG_HOAT_DONG: { text: "Đang hoạt động", color: "#3A7CA5" },
  HOAN_THANH: { text: "Đã hoàn thành", color: "#3F8F5B" },
  HUY: { text: "Đã hủy", color: "#C8453B" },
};

const formatHhMm = (raw: string): string => (raw ? raw.slice(0, 5) : "—");

const parseTimeToDayjs = (raw?: string): Dayjs | undefined => {
  if (!raw) return undefined;
  const clean = raw.slice(0, 5);
  const parsed = dayjs(clean, "HH:mm", true);
  return parsed.isValid() ? parsed : undefined;
};

const AdminLichPage: React.FC = () => {
  const [dateRange, setDateRange] = useState<
    [Dayjs | null, Dayjs | null] | null
  >(null);
  const [khoaHocId, setKhoaHocId] = useState<number | undefined>(undefined);
  const [hlvId, setHlvId] = useState<number | undefined>(undefined);
  const [phongId, setPhongId] = useState<number | undefined>(undefined);
  const [selectedSession, setSelectedSession] =
    useState<LichBuoiHocItem | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [adjustForm] = Form.useForm<AdjustFormValues>();

  const filterParams = {
    tuNgay: dateRange?.[0]?.format("YYYY-MM-DD"),
    denNgay: dateRange?.[1]?.format("YYYY-MM-DD"),
    khoaHocId,
    hlvId,
    phongId,
  };

  const {
    data: sessions = [],
    isLoading,
    isError,
  } = useAdminLich(filterParams);

  const dieuChinhMutation = useDieuChinhBuoiHoc();

  const { data: khoaHocOptions = [] } = useQuery<OptionItem[]>({
    queryKey: ["lich-filter-khoa-hoc"],
    queryFn: async () => {
      const res = await axiosClient.get<
        PageResponse<{ khoaHocId: number; tenKhoaHoc: string }>
      >("/api/admin/khoa-hoc", { params: { page: 0, size: 100 } });
      return (res.data.content ?? []).map((k) => ({
        value: k.khoaHocId,
        label: k.tenKhoaHoc,
      }));
    },
  });

  const { data: hlvOptions = [] } = useQuery<OptionItem[]>({
    queryKey: ["lich-filter-hlv"],
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<AdminNguoiDung>>(
        "/api/admin/nguoi-dung",
        { params: { vaiTro: "ROLE_HLV", page: 0, size: 100 } },
      );
      return (res.data.content ?? [])
        .filter((u) => u.hlvId != null)
        .map((u) => ({ value: u.hlvId as number, label: u.hoTen }));
    },
  });

  const { data: phongOptions = [] } = useQuery<OptionItem[]>({
    queryKey: ["lich-filter-phong"],
    queryFn: async () => {
      const res = await axiosClient.get<
        PageResponse<{ phongId: number; tenPhong: string }>
      >("/api/admin/phong-tap", { params: { page: 0, size: 100 } });
      return (res.data.content ?? []).map((p) => ({
        value: p.phongId,
        label: p.tenPhong,
      }));
    },
  });

  const handleOpenSessionModal = (session: LichBuoiHocItem) => {
    setSubmitError(null);
    setSelectedSession(session);
    adjustForm.setFieldsValue({
      hlvId: session.hlvId,
      phongId: session.phongId,
      ngayHoc: session.ngayHoc
        ? dayjs(session.ngayHoc, "YYYY-MM-DD")
        : undefined,
      gioBatDau: parseTimeToDayjs(session.gioBatDau),
      gioKetThuc: parseTimeToDayjs(session.gioKetThuc),
      trangThai: session.trangThai,
      ghiChu: "",
    });
  };

  const handleCloseSessionModal = () => {
    setSubmitError(null);
    setSelectedSession(null);
    adjustForm.resetFields();
  };

  const statusMeta = selectedSession
    ? (TRANG_THAI_BUOI_LABEL[selectedSession.trangThai] ?? {
        text: selectedSession.trangThai,
        color: "#3A7CA5",
      })
    : null;

  const handleResetFilters = () => {
    setDateRange(null);
    setKhoaHocId(undefined);
    setHlvId(undefined);
    setPhongId(undefined);
  };

  const handleSaveAdjustment = async () => {
    if (!selectedSession) return;
    setSubmitError(null);
    try {
      const values = await adjustForm.validateFields();
      const res = await dieuChinhMutation.mutateAsync({
        buoiHocId: selectedSession.buoiHocId,
        payload: {
          hlvId: values.hlvId,
          phongId: values.phongId,
          ngayHoc: values.ngayHoc
            ? values.ngayHoc.format("YYYY-MM-DD")
            : undefined,
          gioBatDau: values.gioBatDau
            ? `${values.gioBatDau.format("HH:mm")}:00`
            : undefined,
          gioKetThuc: values.gioKetThuc
            ? `${values.gioKetThuc.format("HH:mm")}:00`
            : undefined,
          trangThai: values.trangThai,
          ghiChu: values.ghiChu?.trim() || undefined,
        },
      });
      message.success(
        `${res.thongDiep} (Đã tạo ${res.soThongBaoDaTao} thông báo email)`,
      );
      handleCloseSessionModal();
    } catch (err: unknown) {
      if ((err as { errorFields?: unknown })?.errorFields) return;
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Không thể cập nhật buổi học";
      setSubmitError(msg);
      message.error(msg);
    }
  };

  return (
    <div style={{ padding: "16px 20px" }}>
      <Row
        justify="space-between"
        align="middle"
        gutter={[12, 12]}
        style={{ marginBottom: 16 }}
      >
        <Col xs={24} md={18}>
          <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
            Lịch Tổng Quan & Điều Chỉnh Buổi Học
          </Title>
          <Text style={{ color: "#5E6E69" }}>
            Xem thời khóa biểu lớp nhóm và ca 1-on-1; bấm vào từng buổi để đổi
            phòng, đổi HLV, điều chỉnh giờ hoặc báo hủy buổi
          </Text>
        </Col>
        <Col xs={24} md={6} style={{ textAlign: "right" }}>
          <Tag
            style={{
              background: "#FFFFFF",
              borderColor: "#E4E1D8",
              color: "#2B3A36",
              padding: "4px 10px",
              borderRadius: 8,
            }}
          >
            Tổng: <strong>{sessions.length}</strong> buổi học
          </Tag>
        </Col>
      </Row>

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Không thể tải dữ liệu lịch buổi học"
          style={{ marginBottom: 16 }}
        />
      )}

      <Card
        style={{
          borderColor: "#E4E1D8",
          borderRadius: 12,
          background: "#FFFFFF",
        }}
      >
        <div
          style={{
            background: "#F7F5F0",
            border: "1px solid #E4E1D8",
            borderRadius: 10,
            padding: 12,
            marginBottom: 16,
          }}
        >
          <Row gutter={[10, 10]} align="middle">
            <Col xs={24} sm={12} md={6}>
              <Select<number>
                allowClear
                showSearch
                optionFilterProp="label"
                placeholder="Lọc theo khóa học"
                style={{ width: "100%" }}
                value={khoaHocId}
                onChange={(val) => setKhoaHocId(val)}
                options={khoaHocOptions}
              />
            </Col>
            <Col xs={24} sm={12} md={5}>
              <Select<number>
                allowClear
                showSearch
                optionFilterProp="label"
                placeholder="Lọc theo HLV"
                style={{ width: "100%" }}
                value={hlvId}
                onChange={(val) => setHlvId(val)}
                options={hlvOptions}
              />
            </Col>
            <Col xs={24} sm={12} md={5}>
              <Select<number>
                allowClear
                showSearch
                optionFilterProp="label"
                placeholder="Lọc theo phòng tập"
                style={{ width: "100%" }}
                value={phongId}
                onChange={(val) => setPhongId(val)}
                options={phongOptions}
              />
            </Col>
            <Col xs={24} sm={12} md={5}>
              <RangePicker
                style={{ width: "100%" }}
                format="DD/MM/YYYY"
                placeholder={["Từ ngày", "Đến ngày"]}
                value={dateRange}
                onChange={(vals) => setDateRange(vals)}
              />
            </Col>
            <Col xs={24} md={3}>
              <Button
                block
                icon={<ReloadOutlined />}
                onClick={handleResetFilters}
              >
                Xóa lọc
              </Button>
            </Col>
          </Row>
        </div>

        {isLoading ? (
          <Card loading />
        ) : sessions.length === 0 ? (
          <Empty description="Không có buổi học nào khớp với bộ lọc" />
        ) : (
          <ScheduleCalendarView
            sessions={sessions}
            onSelectSession={handleOpenSessionModal}
          />
        )}
      </Card>

      <Modal
        title={
          selectedSession
            ? `Chi tiết & Điều chỉnh — ${selectedSession.tenBuoiHoc}`
            : "Chi tiết buổi học"
        }
        open={!!selectedSession}
        onCancel={handleCloseSessionModal}
        width={580}
        footer={
          <Space>
            <Button onClick={handleCloseSessionModal}>Đóng</Button>
            <Button
              type="primary"
              loading={dieuChinhMutation.isPending}
              onClick={handleSaveAdjustment}
            >
              Lưu điều chỉnh
            </Button>
          </Space>
        }
      >
        {selectedSession && statusMeta && (
          <>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Loại lịch">
                {selectedSession.loaiLich === "1ON1"
                  ? "Yoga 1-on-1"
                  : "Lớp nhóm"}
              </Descriptions.Item>
              <Descriptions.Item label="Lịch hiện tại">
                {selectedSession.ngayHoc} ·{" "}
                {formatHhMm(selectedSession.gioBatDau)} –{" "}
                {formatHhMm(selectedSession.gioKetThuc)}
              </Descriptions.Item>
              <Descriptions.Item label="HLV / Phòng hiện tại">
                {selectedSession.tenHlv} · {selectedSession.tenPhong}
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái hiện tại">
                <Tag color={statusMeta.color}>{statusMeta.text}</Tag>
              </Descriptions.Item>
            </Descriptions>

            <Divider style={{ margin: "14px 0" }}>
              Điều chỉnh / Báo nghỉ buổi học
            </Divider>

            {submitError && (
              <Alert
                type="error"
                showIcon
                message={submitError}
                style={{ marginBottom: 12 }}
              />
            )}

            <Form form={adjustForm} layout="vertical">
              <Row gutter={12}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="hlvId"
                    label="Huấn luyện viên"
                    rules={[{ required: true, message: "Vui lòng chọn HLV" }]}
                  >
                    <Select<number>
                      showSearch
                      optionFilterProp="label"
                      options={hlvOptions}
                      placeholder="Chọn HLV"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="phongId"
                    label="Phòng tập"
                    rules={[
                      { required: true, message: "Vui lòng chọn phòng tập" },
                    ]}
                  >
                    <Select<number>
                      showSearch
                      optionFilterProp="label"
                      options={phongOptions}
                      placeholder="Chọn phòng tập"
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={12}>
                <Col xs={24} sm={8}>
                  <Form.Item
                    name="ngayHoc"
                    label="Ngày học"
                    rules={[
                      { required: true, message: "Vui lòng chọn ngày học" },
                    ]}
                  >
                    <DatePicker style={{ width: "100%" }} format="YYYY-MM-DD" />
                  </Form.Item>
                </Col>
                <Col xs={12} sm={8}>
                  <Form.Item
                    name="gioBatDau"
                    label="Giờ bắt đầu"
                    rules={[{ required: true, message: "Chọn giờ bắt đầu" }]}
                  >
                    <TimePicker
                      style={{ width: "100%" }}
                      format="HH:mm"
                      minuteStep={15}
                    />
                  </Form.Item>
                </Col>
                <Col xs={12} sm={8}>
                  <Form.Item
                    name="gioKetThuc"
                    label="Giờ kết thúc"
                    rules={[{ required: true, message: "Chọn giờ kết thúc" }]}
                  >
                    <TimePicker
                      style={{ width: "100%" }}
                      format="HH:mm"
                      minuteStep={15}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                name="trangThai"
                label="Trạng thái buổi học"
                rules={[
                  { required: true, message: "Vui lòng chọn trạng thái" },
                ]}
              >
                <Select
                  options={[
                    { value: "SAP_TOI", label: "Sắp tới" },
                    { value: "DANG_HOAT_DONG", label: "Đang hoạt động" },
                    { value: "HOAN_THANH", label: "Đã hoàn thành" },
                    { value: "HUY", label: "Hủy buổi / Báo nghỉ" },
                  ]}
                />
              </Form.Item>

              <Form.Item
                name="ghiChu"
                label="Ghi chú / Lý do điều chỉnh hoặc hủy"
              >
                <Input.TextArea
                  rows={2}
                  maxLength={255}
                  placeholder="Ví dụ: Đổi sang Phòng Tĩnh Tâm, hoặc HLV báo nghỉ đột xuất..."
                />
              </Form.Item>
            </Form>
          </>
        )}
      </Modal>
    </div>
  );
};

export default AdminLichPage;
