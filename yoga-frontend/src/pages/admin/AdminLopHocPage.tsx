import React, { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Col,
  DatePicker,
  Descriptions,
  Empty,
  Form,
  Input,
  InputNumber,
  List,
  message,
  Modal,
  Radio,
  Row,
  Select,
  Space,
  Table,
  Tag,
  TimePicker,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import dayjs, { Dayjs } from "dayjs";
import axiosClient from "../../api/axiosClient";
import {
  useAdminLopHocDetail,
  useAdminLopHocList,
  useCreateLopHoc,
  useUpdateLopHoc,
} from "../../hooks/useAdminLopHoc";
import type {
  AdminCreateLopHocFormValues,
  AdminUpdateLopHocFormValues,
  BuoiHocItem,
  LopHocItem,
  TrangThaiLopHoc,
  XungDotLichItem,
} from "../../types/adminLopHoc";
import type { AdminNguoiDung } from "../../types/adminNguoiDung";
import type { PageResponse } from "../../types/adminPhongTap";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

interface SelectOption {
  value: number;
  label: string;
}

interface LopHocModalFormValues {
  tenLop: string;
  khoaHocId?: number;
  hlvId?: number;
  phongId?: number;
  ngayBatDau: Dayjs;
  thuTrongTuan: number[];
  gioBatDau: Dayjs;
  gioKetThuc: Dayjs;
  soHocVienToiDa: number;
  xuLyXungDot: "DUNG" | "BO_QUA";
}

const THU_CHECKBOX_OPTIONS = [
  { label: "Thứ 2", value: 2 },
  { label: "Thứ 3", value: 3 },
  { label: "Thứ 4", value: 4 },
  { label: "Thứ 5", value: 5 },
  { label: "Thứ 6", value: 6 },
  { label: "Thứ 7", value: 7 },
  { label: "Chủ nhật", value: 8 },
];

const THU_SHORT: Record<number, string> = {
  2: "T2",
  3: "T3",
  4: "T4",
  5: "T5",
  6: "T6",
  7: "T7",
  8: "CN",
};

const TRANG_THAI_LOP_META: Record<
  TrangThaiLopHoc,
  { label: string; color: string }
> = {
  MO_DANG_KY: { label: "Mở đăng ký", color: "#3A7CA5" },
  DANG_DIEN_RA: { label: "Đang diễn ra", color: "#3F8F5B" },
  KET_THUC: { label: "Kết thúc", color: "#8A8F98" },
  HUY: { label: "Đã hủy", color: "#C8453B" },
};

const TRANG_THAI_BUOI_META: Record<string, { label: string; color: string }> = {
  SAP_TOI: { label: "Sắp tới", color: "#3A7CA5" },
  HOAN_THANH: { label: "Đã hoàn thành", color: "#3F8F5B" },
  HUY: { label: "Đã hủy", color: "#C8453B" },
};

const formatThu = (raw: string): string =>
  raw
    .split(",")
    .map((s) => THU_SHORT[Number(s.trim())] ?? s.trim())
    .join(", ");

const parseThuArray = (raw: string): number[] =>
  raw
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => !Number.isNaN(n) && n >= 2 && n <= 8);

const formatHhMm = (raw: string): string => (raw ? raw.slice(0, 5) : "—");

const parseTimeToDayjs = (raw: string): Dayjs => {
  const clean = formatHhMm(raw);
  const parsed = dayjs(clean, "HH:mm", true);
  return parsed.isValid() ? parsed : dayjs("08:00", "HH:mm");
};

const parseDateToDayjs = (raw?: string): Dayjs => {
  if (!raw) return dayjs();
  const parsed = dayjs(raw, "YYYY-MM-DD", true);
  return parsed.isValid() ? parsed : dayjs();
};

const computeEffectiveLopStatus = (lop: LopHocItem): TrangThaiLopHoc => {
  if (lop.trangThai === "HUY" || lop.trangThai === "KET_THUC") {
    return lop.trangThai;
  }

  const todayStr = dayjs().format("YYYY-MM-DD");
  if (lop.ngayBatDau && todayStr < lop.ngayBatDau) {
    return "MO_DANG_KY";
  }

  const sessions = lop.buoiHocs ?? [];
  if (sessions.length > 0) {
    const now = Date.now();
    const allEnded = sessions.every((b) => {
      if (b.trangThai === "HOAN_THANH" || b.trangThai === "HUY") return true;
      const endTime = b.gioKetThuc ? b.gioKetThuc.slice(0, 5) : "23:59";
      const endDateTime = new Date(`${b.ngayHoc}T${endTime}:00`).getTime();
      return !Number.isNaN(endDateTime) && endDateTime < now;
    });
    if (allEnded) {
      return "KET_THUC";
    }
  }

  if (lop.ngayBatDau && todayStr >= lop.ngayBatDau) {
    return "DANG_DIEN_RA";
  }

  return lop.trangThai;
};

const extractErrorMessage = (err: unknown, fallback: string): string => {
  if (typeof err === "object" && err !== null && "response" in err) {
    const res = (err as { response?: { data?: { message?: unknown } } })
      .response;
    if (typeof res?.data?.message === "string" && res.data.message) {
      return res.data.message;
    }
  }
  return fallback;
};

const isValidationErr = (err: unknown): boolean =>
  typeof err === "object" && err !== null && "errorFields" in err;

const AdminLopHocPage: React.FC = () => {
  const [form] = Form.useForm<LopHocModalFormValues>();
  const [editForm] = Form.useForm<LopHocModalFormValues>();
  const [keyword, setKeyword] = useState<string>("");
  const [trangThaiFilter, setTrangThaiFilter] = useState<
    TrangThaiLopHoc | undefined
  >(undefined);
  const [dateRange, setDateRange] = useState<
    [Dayjs | null, Dayjs | null] | null
  >(null);
  const [page, setPage] = useState<number>(0);
  const [size, setSize] = useState<number>(10);

  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [editingLop, setEditingLop] = useState<LopHocItem | null>(null);
  const [selectedLopId, setSelectedLopId] = useState<number | null>(null);
  const [conflictModal, setConflictModal] = useState<{
    message: string;
    items: XungDotLichItem[];
  } | null>(null);

  const hasClientFilter = Boolean(
    trangThaiFilter || (dateRange && (dateRange[0] || dateRange[1])),
  );

  const { data, isLoading, isError } = useAdminLopHocList({
    keyword: keyword.trim() || undefined,
    page: hasClientFilter ? 0 : page,
    size: hasClientFilter ? 200 : size,
  });

  const detailQuery = useAdminLopHocDetail(selectedLopId);
  const createMutation = useCreateLopHoc();
  const updateMutation = useUpdateLopHoc();

  const filteredRows = useMemo(() => {
    const raw = data?.content ?? [];
    const startStr = dateRange?.[0]?.format("YYYY-MM-DD");
    const endStr = dateRange?.[1]?.format("YYYY-MM-DD");

    return raw.filter((item) => {
      if (
        trangThaiFilter &&
        computeEffectiveLopStatus(item) !== trangThaiFilter
      ) {
        return false;
      }
      if (startStr && item.ngayBatDau && item.ngayBatDau < startStr) {
        return false;
      }
      if (endStr && item.ngayBatDau && item.ngayBatDau > endStr) {
        return false;
      }
      return true;
    });
  }, [data?.content, trangThaiFilter, dateRange]);

  const { data: khoaHocOptions = [] } = useQuery<SelectOption[]>({
    queryKey: ["lop-hoc-select-khoa-nhom"],
    queryFn: async () => {
      const res = await axiosClient.get<
        PageResponse<{
          khoaHocId: number;
          tenKhoaHoc: string;
          loaiKhoaHoc: string;
          tongSoBuoi: number;
        }>
      >("/api/admin/khoa-hoc", { params: { page: 0, size: 100 } });
      return (res.data.content ?? [])
        .filter((k) => k.loaiKhoaHoc === "NHOM")
        .map((k) => ({
          value: k.khoaHocId,
          label: `${k.tenKhoaHoc} (${k.tongSoBuoi} buổi)`,
        }));
    },
  });

  const { data: hlvOptions = [] } = useQuery<SelectOption[]>({
    queryKey: ["lop-hoc-select-hlv"],
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<AdminNguoiDung>>(
        "/api/admin/nguoi-dung",
        { params: { vaiTro: "ROLE_HLV", trangThai: true, page: 0, size: 100 } },
      );
      return (res.data.content ?? [])
        .filter((u) => u.hlvId != null)
        .map((u) => ({
          value: u.hlvId as number,
          label: u.hoTen,
        }));
    },
  });

  const { data: phongOptions = [] } = useQuery<SelectOption[]>({
    queryKey: ["lop-hoc-select-phong"],
    queryFn: async () => {
      const res = await axiosClient.get<
        PageResponse<{
          phongId: number;
          tenPhong: string;
          sucChua: number;
          trangThai: boolean;
        }>
      >("/api/admin/phong-tap", { params: { page: 0, size: 100 } });
      return (res.data.content ?? [])
        .filter((p) => p.trangThai)
        .map((p) => ({
          value: p.phongId,
          label: `${p.tenPhong} (${p.sucChua} chỗ)`,
        }));
    },
  });

  const openCreateModal = () => {
    form.resetFields();
    form.setFieldsValue({
      tenLop: "",
      khoaHocId: khoaHocOptions[0]?.value,
      hlvId: hlvOptions[0]?.value,
      phongId: phongOptions[0]?.value,
      ngayBatDau: dayjs(),
      thuTrongTuan: [2, 4, 6],
      gioBatDau: dayjs("08:00", "HH:mm"),
      gioKetThuc: dayjs("09:00", "HH:mm"),
      soHocVienToiDa: 15,
      xuLyXungDot: "DUNG",
    });
    setIsCreateOpen(true);
  };

  const handleCreateSubmit = async () => {
    try {
      const values = await form.validateFields();
      const startStr = values.gioBatDau.format("HH:mm");
      const endStr = values.gioKetThuc.format("HH:mm");
      if (endStr <= startStr) {
        message.error("Giờ kết thúc phải lớn hơn giờ bắt đầu");
        return;
      }

      const payload: AdminCreateLopHocFormValues = {
        tenLop: values.tenLop,
        khoaHocId: values.khoaHocId as number,
        hlvId: values.hlvId as number,
        phongId: values.phongId as number,
        ngayBatDau: values.ngayBatDau.format("YYYY-MM-DD"),
        thuTrongTuan: values.thuTrongTuan,
        gioBatDau: startStr,
        gioKetThuc: endStr,
        soHocVienToiDa: values.soHocVienToiDa,
        xuLyXungDot: values.xuLyXungDot,
      };

      const created = await createMutation.mutateAsync(payload);
      message.success(
        `Đã mở lớp "${created.tenLop}" và sinh ${created.soBuoiDaSinh} buổi học`,
      );
      setIsCreateOpen(false);
      setSelectedLopId(created.lopHocId);

      if (created.xungDot && created.xungDot.length > 0) {
        setConflictModal({
          message:
            "Đã bỏ qua một số ngày xung đột và sinh đủ số buổi theo chế độ BỎ QUA.",
          items: created.xungDot,
        });
      }
    } catch (err: unknown) {
      if (isValidationErr(err)) return;
      const msg = extractErrorMessage(err, "Không thể mở lớp và sinh lịch");
      setConflictModal({
        message: msg,
        items: [],
      });
    }
  };

  const openEditModal = (lop: LopHocItem) => {
    setEditingLop(lop);
    editForm.setFieldsValue({
      tenLop: lop.tenLop,
      hlvId: lop.hlvId,
      phongId: lop.phongId,
      ngayBatDau: parseDateToDayjs(lop.ngayBatDau),
      thuTrongTuan: parseThuArray(lop.thuTrongTuan),
      gioBatDau: parseTimeToDayjs(lop.gioBatDau),
      gioKetThuc: parseTimeToDayjs(lop.gioKetThuc),
      soHocVienToiDa: lop.soHocVienToiDa,
      xuLyXungDot: "DUNG",
    });
  };

  const handleEditSubmit = async () => {
    if (!editingLop) return;
    try {
      const values = await editForm.validateFields();
      const startStr = values.gioBatDau.format("HH:mm");
      const endStr = values.gioKetThuc.format("HH:mm");
      if (endStr <= startStr) {
        message.error("Giờ kết thúc phải lớn hơn giờ bắt đầu");
        return;
      }

      const payload: AdminUpdateLopHocFormValues = {
        tenLop: values.tenLop,
        hlvId: values.hlvId as number,
        phongId: values.phongId as number,
        ngayBatDau: values.ngayBatDau.format("YYYY-MM-DD"),
        thuTrongTuan: values.thuTrongTuan,
        gioBatDau: startStr,
        gioKetThuc: endStr,
        soHocVienToiDa: values.soHocVienToiDa,
        xuLyXungDot: values.xuLyXungDot,
      };

      const updated = await updateMutation.mutateAsync({
        id: editingLop.lopHocId,
        payload,
      });
      message.success(`Đã cập nhật lớp "${updated.tenLop}"`);
      setEditingLop(null);
      if (selectedLopId === updated.lopHocId) {
        detailQuery.refetch();
      }

      if (updated.xungDot && updated.xungDot.length > 0) {
        setConflictModal({
          message:
            "Một số buổi bị xung đột và đã được giữ nguyên/bỏ qua theo chế độ BỎ QUA.",
          items: updated.xungDot,
        });
      }
    } catch (err: unknown) {
      if (isValidationErr(err)) return;
      const msg = extractErrorMessage(err, "Không thể cập nhật lớp học");
      setConflictModal({
        message: msg,
        items: [],
      });
    }
  };

  const activePage = hasClientFilter ? 1 : (data?.number ?? page) + 1;
  const activePageSize = hasClientFilter ? size : (data?.size ?? size);

  const columns: ColumnsType<LopHocItem> = [
    {
      title: "STT",
      key: "stt",
      width: 65,
      align: "center",
      render: (_, __, idx) => (activePage - 1) * activePageSize + idx + 1,
    },
    {
      title: "Tên lớp & Khóa học",
      key: "className",
      render: (_, r) => (
        <div>
          <Text strong>{r.tenLop}</Text>
          <div style={{ fontSize: 12, color: "#5E6E69" }}>{r.tenKhoaHoc}</div>
        </div>
      ),
    },
    {
      title: "HLV & Phòng",
      key: "resource",
      render: (_, r) => (
        <div>
          <div style={{ fontSize: 13 }}>{r.tenHlv}</div>
          <div style={{ fontSize: 12, color: "#5E6E69" }}>
            {r.tenPhong} • Tối đa {r.soHocVienToiDa} HV
          </div>
        </div>
      ),
    },
    {
      title: "Lịch mẫu",
      key: "schedule",
      width: 185,
      render: (_, r) => (
        <div style={{ fontSize: 12 }}>
          <div>
            Từ {r.ngayBatDau} ({formatThu(r.thuTrongTuan)})
          </div>
          <div style={{ color: "#5E6E69" }}>
            {formatHhMm(r.gioBatDau)} – {formatHhMm(r.gioKetThuc)}
          </div>
        </div>
      ),
    },
    {
      title: "Số buổi",
      key: "sessionsCount",
      width: 100,
      render: (_, r) => (
        <Tag color={r.soBuoiDaSinh === r.tongSoBuoi ? "#3F8F5B" : "#3A7CA5"}>
          {r.soBuoiDaSinh}/{r.tongSoBuoi}
        </Tag>
      ),
    },
    {
      title: "Trạng thái",
      key: "trangThai",
      width: 135,
      render: (_, r) => {
        const effective = computeEffectiveLopStatus(r);
        const meta = TRANG_THAI_LOP_META[effective] ?? {
          label: effective,
          color: "#3A7CA5",
        };
        return <Tag color={meta.color}>{meta.label}</Tag>;
      },
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 170,
      align: "right",
      render: (_, r) => (
        <Space size={6}>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEditModal(r)}
          >
            Sửa
          </Button>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => setSelectedLopId(r.lopHocId)}
          >
            Chi tiết
          </Button>
        </Space>
      ),
    },
  ];

  const sessionColumns: ColumnsType<BuoiHocItem> = [
    {
      title: "STT",
      key: "stt",
      width: 60,
      align: "center",
      render: (_, b, idx) => b.soBuoi ?? idx + 1,
    },
    { title: "Ngày học", dataIndex: "ngayHoc", key: "ngayHoc", width: 120 },
    {
      title: "Khung giờ",
      key: "time",
      width: 120,
      render: (_, b) =>
        `${formatHhMm(b.gioBatDau)} – ${formatHhMm(b.gioKetThuc)}`,
    },
    { title: "Phòng", dataIndex: "tenPhong", key: "tenPhong" },
    { title: "HLV", dataIndex: "tenHlv", key: "tenHlv" },
    {
      title: "Trạng thái",
      dataIndex: "trangThai",
      key: "trangThai",
      width: 135,
      render: (st: string) => {
        const meta = TRANG_THAI_BUOI_META[st] ?? {
          label: st,
          color: "#3A7CA5",
        };
        return <Tag color={meta.color}>{meta.label}</Tag>;
      },
    },
  ];

  return (
    <div style={{ padding: "16px 20px" }}>
      <Row
        justify="space-between"
        align="middle"
        gutter={[16, 16]}
        style={{ marginBottom: 20 }}
      >
        <Col xs={24} md={16}>
          <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
            Mở Lớp Nhóm & Tự Động Sinh Lịch
          </Title>
          <Text style={{ color: "#5E6E69" }}>
            Tạo lớp nhóm và sinh danh sách buổi học theo lịch định kỳ, kiểm tra
            giờ rảnh HLV và chống trùng phòng/HLV
          </Text>
        </Col>
        <Col xs={24} md={8} style={{ textAlign: "right" }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={openCreateModal}
          >
            Mở lớp mới
          </Button>
        </Col>
      </Row>

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Không thể tải danh sách lớp học"
          style={{ marginBottom: 16 }}
        />
      )}

      <Card style={{ borderColor: "#E4E1D8" }}>
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} md={7}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Tìm tên lớp hoặc khóa học..."
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(0);
              }}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select<TrangThaiLopHoc | "ALL">
              style={{ width: "100%" }}
              value={trangThaiFilter ?? "ALL"}
              onChange={(val) => {
                setTrangThaiFilter(val === "ALL" ? undefined : val);
                setPage(0);
              }}
              options={[
                { label: "Tất cả trạng thái", value: "ALL" },
                { label: "Mở đăng ký", value: "MO_DANG_KY" },
                { label: "Đang diễn ra", value: "DANG_DIEN_RA" },
                { label: "Kết thúc", value: "KET_THUC" },
                { label: "Đã hủy", value: "HUY" },
              ]}
            />
          </Col>
          <Col xs={24} sm={24} md={8}>
            <RangePicker
              style={{ width: "100%" }}
              format="DD/MM/YYYY"
              placeholder={["Từ ngày bắt đầu", "Đến ngày bắt đầu"]}
              value={dateRange}
              onChange={(vals) => {
                setDateRange(vals);
                setPage(0);
              }}
            />
          </Col>
          <Col xs={24} sm={24} md={3}>
            <Button
              block
              onClick={() => {
                setKeyword("");
                setTrangThaiFilter(undefined);
                setDateRange(null);
                setPage(0);
              }}
            >
              Đặt lại
            </Button>
          </Col>
        </Row>

        <Table<LopHocItem>
          rowKey="lopHocId"
          loading={isLoading}
          columns={columns}
          dataSource={filteredRows}
          locale={{
            emptyText: <Empty description="Chưa có lớp học nào được mở" />,
          }}
          scroll={{ x: 960 }}
          pagination={
            hasClientFilter
              ? {
                  pageSize: size,
                  showSizeChanger: true,
                  onChange: (_, s) => setSize(s),
                }
              : {
                  current: (data?.number ?? page) + 1,
                  pageSize: data?.size ?? size,
                  total: data?.totalElements ?? 0,
                  showSizeChanger: true,
                  onChange: (nextPage, nextSize) => {
                    setPage(nextPage - 1);
                    setSize(nextSize);
                  },
                }
          }
        />
      </Card>

      <Modal
        title="Mở lớp nhóm & Tự động sinh lịch"
        width={640}
        centered
        open={isCreateOpen}
        onOk={handleCreateSubmit}
        onCancel={() => setIsCreateOpen(false)}
        confirmLoading={createMutation.isPending}
        okText="Tạo lớp & Sinh lịch"
        cancelText="Hủy"
      >
        <Form<LopHocModalFormValues>
          form={form}
          layout="vertical"
          style={{ marginTop: 12 }}
        >
          <Form.Item
            name="tenLop"
            label="Tên đợt khai giảng / lớp học"
            rules={[{ required: true, message: "Vui lòng nhập tên lớp" }]}
          >
            <Input placeholder="VD: Hatha Sáng Thứ 2-4-6 (K02)" />
          </Form.Item>

          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="khoaHocId"
                label="Khóa học nhóm (NHOM)"
                rules={[{ required: true, message: "Chọn khóa học" }]}
              >
                <Select options={khoaHocOptions} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="hlvId"
                label="Huấn luyện viên"
                rules={[{ required: true, message: "Chọn HLV" }]}
              >
                <Select options={hlvOptions} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="phongId"
                label="Phòng tập"
                rules={[{ required: true, message: "Chọn phòng tập" }]}
              >
                <Select options={phongOptions} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="ngayBatDau"
                label="Ngày bắt đầu"
                rules={[{ required: true, message: "Chọn ngày bắt đầu" }]}
              >
                <DatePicker
                  style={{ width: "100%" }}
                  format="DD/MM/YYYY"
                  placeholder="Chọn ngày"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="thuTrongTuan"
            label="Các thứ học trong tuần"
            rules={[
              {
                type: "array",
                min: 1,
                required: true,
                message: "Chọn ít nhất 1 thứ",
              },
            ]}
          >
            <Checkbox.Group options={THU_CHECKBOX_OPTIONS} />
          </Form.Item>

          <Row gutter={12}>
            <Col xs={24} sm={8}>
              <Form.Item
                name="gioBatDau"
                label="Giờ bắt đầu"
                rules={[{ required: true, message: "Chọn giờ bắt đầu" }]}
              >
                <TimePicker
                  style={{ width: "100%" }}
                  format="HH:mm"
                  minuteStep={5}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item
                name="gioKetThuc"
                label="Giờ kết thúc"
                rules={[{ required: true, message: "Chọn giờ kết thúc" }]}
              >
                <TimePicker
                  style={{ width: "100%" }}
                  format="HH:mm"
                  minuteStep={5}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item
                name="soHocVienToiDa"
                label="Sĩ số tối đa"
                rules={[{ required: true, message: "Nhập sĩ số tối đa" }]}
              >
                <InputNumber min={1} max={200} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="xuLyXungDot"
            label="Cách xử lý khi gặp xung đột lịch / ngoài giờ làm việc HLV"
          >
            <Radio.Group>
              <Radio value="DUNG">DỪNG (báo lỗi & rollback)</Radio>
              <Radio value="BO_QUA">BỎ QUA ngày xung đột & sinh tiếp</Radio>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={
          editingLop
            ? `Chỉnh sửa lớp học #${editingLop.lopHocId}`
            : "Chỉnh sửa lớp học"
        }
        width={640}
        centered
        open={!!editingLop}
        onOk={handleEditSubmit}
        onCancel={() => setEditingLop(null)}
        confirmLoading={updateMutation.isPending}
        okText="Lưu thay đổi"
        cancelText="Hủy"
      >
        {editingLop && (
          <Alert
            type="info"
            showIcon
            style={{ marginTop: 12, marginBottom: 12 }}
            message={`Khóa học: ${editingLop.tenKhoaHoc}`}
            description="Thay đổi ngày bắt đầu, HLV, phòng hoặc khung giờ sẽ đồng bộ lại lịch và trạng thái lớp/buổi học (trừ buổi đã hủy)."
          />
        )}
        <Form<LopHocModalFormValues>
          form={editForm}
          layout="vertical"
          style={{ marginTop: 8 }}
        >
          <Form.Item
            name="tenLop"
            label="Tên lớp học"
            rules={[{ required: true, message: "Vui lòng nhập tên lớp" }]}
          >
            <Input placeholder="VD: Hatha Sáng Thứ 2-4-6 (K02)" />
          </Form.Item>

          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="hlvId"
                label="Huấn luyện viên"
                rules={[{ required: true, message: "Chọn HLV" }]}
              >
                <Select options={hlvOptions} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="phongId"
                label="Phòng tập"
                rules={[{ required: true, message: "Chọn phòng tập" }]}
              >
                <Select options={phongOptions} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="ngayBatDau"
                label="Ngày bắt đầu"
                rules={[{ required: true, message: "Chọn ngày bắt đầu" }]}
              >
                <DatePicker
                  style={{ width: "100%" }}
                  format="DD/MM/YYYY"
                  placeholder="Chọn ngày"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="soHocVienToiDa"
                label="Sĩ số tối đa"
                rules={[{ required: true, message: "Nhập sĩ số tối đa" }]}
              >
                <InputNumber min={1} max={200} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="thuTrongTuan"
            label="Các thứ học trong tuần"
            rules={[
              {
                type: "array",
                min: 1,
                required: true,
                message: "Chọn ít nhất 1 thứ",
              },
            ]}
          >
            <Checkbox.Group options={THU_CHECKBOX_OPTIONS} />
          </Form.Item>

          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="gioBatDau"
                label="Giờ bắt đầu"
                rules={[{ required: true, message: "Chọn giờ bắt đầu" }]}
              >
                <TimePicker
                  style={{ width: "100%" }}
                  format="HH:mm"
                  minuteStep={5}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="gioKetThuc"
                label="Giờ kết thúc"
                rules={[{ required: true, message: "Chọn giờ kết thúc" }]}
              >
                <TimePicker
                  style={{ width: "100%" }}
                  format="HH:mm"
                  minuteStep={5}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="xuLyXungDot"
            label="Cách xử lý khi gặp xung đột lịch / ngoài giờ làm việc HLV"
          >
            <Radio.Group>
              <Radio value="DUNG">DỪNG (báo lỗi & không cập nhật)</Radio>
              <Radio value="BO_QUA">BỎ QUA buổi xung đột & cập nhật tiếp</Radio>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Báo cáo xung đột sinh lịch"
        centered
        open={!!conflictModal}
        onCancel={() => setConflictModal(null)}
        footer={
          <Button type="primary" onClick={() => setConflictModal(null)}>
            Đã hiểu
          </Button>
        }
      >
        {conflictModal && (
          <div>
            <Alert
              type={conflictModal.items.length > 0 ? "warning" : "error"}
              showIcon
              message={conflictModal.message}
              style={{ marginBottom: 12 }}
            />
            {conflictModal.items.length > 0 && (
              <List
                size="small"
                bordered
                dataSource={conflictModal.items}
                renderItem={(item) => (
                  <List.Item>
                    <Text strong>{item.ngay}</Text>: {item.lyDo}
                  </List.Item>
                )}
              />
            )}
          </div>
        )}
      </Modal>

      <Modal
        title={
          detailQuery.data
            ? `Chi tiết lớp & Danh sách buổi học: ${detailQuery.data.tenLop}`
            : "Chi tiết lớp học"
        }
        width={780}
        centered
        open={!!selectedLopId}
        onCancel={() => setSelectedLopId(null)}
        footer={
          <Button type="primary" onClick={() => setSelectedLopId(null)}>
            Đóng
          </Button>
        }
      >
        {detailQuery.isLoading ? (
          <Card loading />
        ) : detailQuery.data ? (
          <div>
            <Descriptions
              column={2}
              bordered
              size="small"
              style={{ marginBottom: 16 }}
            >
              <Descriptions.Item label="Khóa học">
                {detailQuery.data.tenKhoaHoc}
              </Descriptions.Item>
              <Descriptions.Item label="HLV">
                {detailQuery.data.tenHlv}
              </Descriptions.Item>
              <Descriptions.Item label="Phòng">
                {detailQuery.data.tenPhong}
              </Descriptions.Item>
              <Descriptions.Item label="Sĩ số tối đa">
                {detailQuery.data.soHocVienToiDa}
              </Descriptions.Item>
              <Descriptions.Item label="Lịch mẫu">
                {formatThu(detailQuery.data.thuTrongTuan)} (
                {formatHhMm(detailQuery.data.gioBatDau)} –{" "}
                {formatHhMm(detailQuery.data.gioKetThuc)})
              </Descriptions.Item>
              <Descriptions.Item label="Buổi đã sinh">
                {detailQuery.data.soBuoiDaSinh}/{detailQuery.data.tongSoBuoi}
              </Descriptions.Item>
            </Descriptions>

            <Table<BuoiHocItem>
              rowKey="buoiHocId"
              size="small"
              scroll={{ x: 640 }}
              pagination={{ pageSize: 6 }}
              columns={sessionColumns}
              dataSource={detailQuery.data.buoiHocs ?? []}
            />
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default AdminLopHocPage;
