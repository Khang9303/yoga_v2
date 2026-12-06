import React, { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Empty,
  Modal,
  Row,
  Select,
  Tag,
  Typography,
} from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import type { Dayjs } from "dayjs";
import axiosClient from "../../api/axiosClient";
import { ScheduleCalendarView } from "../../components/ScheduleCalendarView";
import { useAdminLich } from "../../hooks/useAdminLich";
import type { LichBuoiHocItem } from "../../types/adminLich";
import type { AdminNguoiDung } from "../../types/adminNguoiDung";
import type { PageResponse } from "../../types/adminPhongTap";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

interface OptionItem {
  value: number;
  label: string;
}

const TRANG_THAI_BUOI_LABEL: Record<string, { text: string; color: string }> = {
  SAP_TOI: { text: "Sắp tới", color: "#3A7CA5" },
  DANG_HOAT_DONG: { text: "Đang hoạt động", color: "#3A7CA5" },
  HOAN_THANH: { text: "Đã hoàn thành", color: "#3F8F5B" },
  HUY: { text: "Đã hủy", color: "#C8453B" },
};

const formatHhMm = (raw: string): string => (raw ? raw.slice(0, 5) : "—");

const AdminLichPage: React.FC = () => {
  const [dateRange, setDateRange] = useState<
    [Dayjs | null, Dayjs | null] | null
  >(null);
  const [khoaHocId, setKhoaHocId] = useState<number | undefined>(undefined);
  const [hlvId, setHlvId] = useState<number | undefined>(undefined);
  const [phongId, setPhongId] = useState<number | undefined>(undefined);
  const [selectedSession, setSelectedSession] =
    useState<LichBuoiHocItem | null>(null);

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
            Lịch Tổng Quan Của Admin
          </Title>
          <Text style={{ color: "#5E6E69" }}>
            Xem thời khóa biểu lớp nhóm và ca 1-on-1 theo khóa học, khoảng ngày,
            HLV hoặc phòng tập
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
            onSelectSession={(s) => setSelectedSession(s)}
          />
        )}
      </Card>

      <Modal
        title={
          selectedSession ? selectedSession.tenBuoiHoc : "Chi tiết buổi học"
        }
        open={!!selectedSession}
        onCancel={() => setSelectedSession(null)}
        footer={
          <Button type="primary" onClick={() => setSelectedSession(null)}>
            Đóng
          </Button>
        }
      >
        {selectedSession && statusMeta && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Loại lịch">
              {selectedSession.loaiLich === "1ON1" ? "Yoga 1-on-1" : "Lớp nhóm"}
            </Descriptions.Item>
            <Descriptions.Item label="Ngày học">
              {selectedSession.ngayHoc}
            </Descriptions.Item>
            <Descriptions.Item label="Khung giờ">
              {formatHhMm(selectedSession.gioBatDau)} –{" "}
              {formatHhMm(selectedSession.gioKetThuc)}
            </Descriptions.Item>
            <Descriptions.Item label="Huấn luyện viên">
              {selectedSession.tenHlv}
            </Descriptions.Item>
            <Descriptions.Item label="Phòng tập">
              {selectedSession.tenPhong}
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái">
              <Tag color={statusMeta.color}>{statusMeta.text}</Tag>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default AdminLichPage;
