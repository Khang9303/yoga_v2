import React, { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Empty,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import {
  CheckOutlined,
  ClearOutlined,
  HeartOutlined,
  ReloadOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { useHlvLichDay } from "../../hooks/useHlvLichDay";
import { useSaveHlvAttendance } from "../../hooks/useHlvDiemDanh";
import TrainerHealthProfileModal from "../../components/trainer/TrainerHealthProfileModal";
import type {
  HlvDiemDanhPayload,
  HlvLichDayHocVienItem,
  HlvLichDayItem,
} from "../../types/hlvLichDay";

const { Title, Text } = Typography;

const LOAI_LICH_LABEL: Record<string, string> = {
  NHOM: "Lớp nhóm",
  "1ON1": "Ca 1-on-1",
};

const TRANG_THAI_CONFIG: Record<string, { label: string; color: string }> = {
  SAP_TOI: { label: "Sắp tới", color: "#3A7CA5" },
  DANG_HOAT_DONG: { label: "Đang diễn ra", color: "#3A7CA5" },
  DANG_DIEN_RA: { label: "Đang diễn ra", color: "#3A7CA5" },
  HOAN_THANH: { label: "Hoàn thành", color: "#3F8F5B" },
  HUY: { label: "Đã hủy", color: "#C8453B" },
};

const DIEM_DANH_LABEL: Record<string, { label: string; color: string }> = {
  CO_MAT: { label: "Có mặt", color: "#3F8F5B" },
  VANG_CO_PHEP: { label: "Vắng có phép", color: "#D89614" },
  VANG_KHONG_PHEP: { label: "Vắng không phép", color: "#C8453B" },
};

function isPastSessionEnd(row: HlvLichDayItem): boolean {
  if (!row.ngayHoc || !row.gioKetThuc) return false;
  if (row.trangThai === "HOAN_THANH" || row.trangThai === "HUY") return false;
  const endTimeStr = row.gioKetThuc.slice(0, 8);
  const endMoment = dayjs(`${row.ngayHoc} ${endTimeStr}`);
  return endMoment.isValid() && endMoment.isBefore(dayjs());
}

const TrainerLichPage: React.FC = () => {
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs());
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs().add(14, "day"));
  const [loaiLich, setLoaiLich] = useState<string | undefined>(undefined);
  const [trangThai, setTrangThai] = useState<string | undefined>(undefined);
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(
    null,
  );
  const [healthTarget, setHealthTarget] = useState<{
    hocVienId: number;
    hoTen?: string | null;
  } | null>(null);

  const [draftStatusMap, setDraftStatusMap] = useState<
    Record<number, "CO_MAT" | "VANG_CO_PHEP" | "VANG_KHONG_PHEP">
  >({});
  const [draftNoteMap, setDraftNoteMap] = useState<Record<number, string>>({});
  const [nextSessionStatus, setNextSessionStatus] = useState<
    "AUTO" | "DANG_HOAT_DONG" | "HOAN_THANH"
  >("AUTO");
  const [savingStudentId, setSavingStudentId] = useState<number | null>(null);

  const queryParams = useMemo(
    () => ({
      from: fromDate ? fromDate.format("YYYY-MM-DD") : undefined,
      to: toDate ? toDate.format("YYYY-MM-DD") : undefined,
      loaiLich,
      trangThai,
    }),
    [fromDate, toDate, loaiLich, trangThai],
  );

  const {
    data: sessions = [],
    isLoading,
    isError,
    refetch,
  } = useHlvLichDay(queryParams);

  const selectedSession = useMemo(
    () => sessions.find((s) => s.buoiHocId === selectedSessionId) ?? null,
    [sessions, selectedSessionId],
  );

  const openSessionModal = (session: HlvLichDayItem) => {
    const nextStatus: Record<
      number,
      "CO_MAT" | "VANG_CO_PHEP" | "VANG_KHONG_PHEP"
    > = {};
    const nextNote: Record<number, string> = {};

    for (const stu of session.danhSachHocVien ?? []) {
      if (!stu.hocVienId) continue;
      const st = stu.trangThaiDiemDanh;
      nextStatus[stu.hocVienId] =
        st === "CO_MAT" || st === "VANG_CO_PHEP" || st === "VANG_KHONG_PHEP"
          ? st
          : "CO_MAT";
      nextNote[stu.hocVienId] = stu.ghiChuDiemDanh ?? "";
    }

    setDraftStatusMap(nextStatus);
    setDraftNoteMap(nextNote);
    setNextSessionStatus(
      session.trangThai === "HOAN_THANH" ? "HOAN_THANH" : "AUTO",
    );
    setSelectedSessionId(session.buoiHocId);
  };

  const closeSessionModal = () => {
    setSelectedSessionId(null);
    setDraftStatusMap({});
    setDraftNoteMap({});
    setNextSessionStatus("AUTO");
  };

  const saveMutation = useSaveHlvAttendance(selectedSession?.buoiHocId);

  const stats = useMemo(() => {
    const total = sessions.length;
    const groupCount = sessions.filter((s) => s.loaiLich === "NHOM").length;
    const oneOnOneCount = sessions.filter((s) => s.loaiLich === "1ON1").length;
    return { total, groupCount, oneOnOneCount };
  }, [sessions]);

  const handleResetFilters = () => {
    setFromDate(dayjs());
    setToDate(dayjs().add(14, "day"));
    setLoaiLich(undefined);
    setTrangThai(undefined);
    refetch();
  };

  const applyQuickRange = (days: number) => {
    setFromDate(dayjs());
    setToDate(dayjs().add(days, "day"));
  };

  const handleSaveStudentAttendance = async (stu: HlvLichDayHocVienItem) => {
    if (!selectedSession || !stu.hocVienId) return;
    const chosenStatus = draftStatusMap[stu.hocVienId] ?? "CO_MAT";
    const payload: HlvDiemDanhPayload = {
      hocVienId: stu.hocVienId,
      trangThai: chosenStatus,
      ghiChu: draftNoteMap[stu.hocVienId] ?? "",
      ...(nextSessionStatus !== "AUTO"
        ? { trangThaiBuoiHoc: nextSessionStatus }
        : {}),
    };
    const isUpdate = Boolean(stu.diemDanhId || stu.trangThaiDiemDanh);

    setSavingStudentId(stu.hocVienId);
    try {
      const res = await saveMutation.mutateAsync({ payload, isUpdate });
      message.success(
        `Đã lưu điểm danh (${DIEM_DANH_LABEL[res.trangThai]?.label ?? res.trangThai}) — Đã dùng ${res.soBuoiDaDung}/${res.soBuoiToiDa} buổi`,
      );
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Không thể lưu điểm danh (kiểm tra lại gói hoặc quyền)";
      message.error(msg);
    } finally {
      setSavingStudentId(null);
    }
  };

  const columns: ColumnsType<HlvLichDayItem> = [
    {
      title: "Ngày & Giờ dạy",
      key: "time",
      width: 170,
      render: (_, row) => (
        <div>
          <Text strong>{row.ngayHoc}</Text>
          <div>
            <Text type="secondary">
              {row.gioBatDau?.slice(0, 5)} – {row.gioKetThuc?.slice(0, 5)}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Buổi dạy / Lớp",
      key: "session",
      render: (_, row) => (
        <div>
          <Text strong>{row.tenBuoiHoc}</Text>
          {row.tenLop && (
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Lớp: {row.tenLop}
              </Text>
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Loại lịch",
      dataIndex: "loaiLich",
      key: "loaiLich",
      width: 130,
      render: (type: string) => (
        <Tag color={type === "NHOM" ? "#5B8E7D" : "#D9885B"}>
          {LOAI_LICH_LABEL[type] ?? type}
        </Tag>
      ),
    },
    {
      title: "Phòng tập",
      key: "room",
      width: 190,
      render: (_, row) =>
        row.tenPhong ? (
          <span>
            {row.tenPhong}
            {typeof row.sucChuaPhong === "number" ? (
              <Text type="secondary"> ({row.sucChuaPhong} chỗ)</Text>
            ) : null}
          </span>
        ) : (
          "—"
        ),
    },
    {
      title: "Học viên",
      key: "students",
      width: 120,
      render: (_, row) => {
        const count = row.soHocVienDaDat ?? row.danhSachHocVien?.length ?? 0;
        return (
          <Button
            size="small"
            icon={<TeamOutlined />}
            onClick={() => openSessionModal(row)}
          >
            {count} HV
          </Button>
        );
      },
    },
    {
      title: "Trạng thái",
      dataIndex: "trangThai",
      key: "trangThai",
      width: 155,
      render: (st: string, row) => {
        const cfg = TRANG_THAI_CONFIG[st];
        const pastEnd = isPastSessionEnd(row);
        return (
          <div>
            <Tag color={cfg?.color ?? "#8A8F98"}>{cfg?.label ?? st}</Tag>
            {pastEnd && (
              <div style={{ marginTop: 2 }}>
                <Text type="warning" style={{ fontSize: 11 }}>
                  Đã qua giờ dạy
                </Text>
              </div>
            )}
          </div>
        );
      },
    },
  ];

  const studentColumns: ColumnsType<HlvLichDayHocVienItem> = [
    {
      title: "Học viên",
      dataIndex: "hoTen",
      key: "hoTen",
      width: 170,
      render: (name: string | null, stu) => (
        <div>
          <Text strong>{name || "—"}</Text>
          {stu.trangThaiDiemDanh && (
            <div style={{ marginTop: 2 }}>
              <Tag
                color={
                  DIEM_DANH_LABEL[stu.trangThaiDiemDanh]?.color ?? "#8A8F98"
                }
              >
                {DIEM_DANH_LABEL[stu.trangThaiDiemDanh]?.label ??
                  stu.trangThaiDiemDanh}
                {stu.truBuoi ? " · Trừ buổi" : ""}
              </Tag>
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Trạng thái điểm danh",
      key: "attendanceStatus",
      width: 165,
      render: (_, stu) =>
        stu.hocVienId ? (
          <Select
            size="small"
            style={{ width: 150 }}
            value={draftStatusMap[stu.hocVienId] ?? "CO_MAT"}
            onChange={(val) =>
              setDraftStatusMap((prev) => ({
                ...prev,
                [stu.hocVienId!]: val,
              }))
            }
            options={[
              { value: "CO_MAT", label: "Có mặt" },
              { value: "VANG_CO_PHEP", label: "Vắng có phép" },
              { value: "VANG_KHONG_PHEP", label: "Vắng không phép" },
            ]}
          />
        ) : (
          "—"
        ),
    },
    {
      title: "Ghi chú",
      key: "note",
      width: 180,
      render: (_, stu) =>
        stu.hocVienId ? (
          <Input
            size="small"
            placeholder="Nhận xét / ghi chú"
            value={draftNoteMap[stu.hocVienId] ?? ""}
            onChange={(e) =>
              setDraftNoteMap((prev) => ({
                ...prev,
                [stu.hocVienId!]: e.target.value,
              }))
            }
          />
        ) : (
          "—"
        ),
    },
    {
      title: "Thao tác",
      key: "actions",
      align: "right",
      width: 195,
      render: (_, stu) => (
        <Space size={4}>
          {stu.hocVienId && (
            <Button
              size="small"
              type="primary"
              icon={<CheckOutlined />}
              loading={savingStudentId === stu.hocVienId}
              disabled={selectedSession?.trangThai === "HUY"}
              onClick={() => handleSaveStudentAttendance(stu)}
            >
              Lưu
            </Button>
          )}
          {stu.hocVienId && (
            <Button
              size="small"
              icon={<HeartOutlined />}
              onClick={() =>
                setHealthTarget({
                  hocVienId: stu.hocVienId!,
                  hoTen: stu.hoTen,
                })
              }
            >
              Sức khỏe
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: "8px 4px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
            Lịch Giảng Dạy & Điểm Danh
          </Title>
          <Text style={{ color: "#5E6E69" }}>
            Theo dõi lịch dạy lớp nhóm và ca 1-on-1, điểm danh học viên và xem
            hồ sơ sức khỏe được chia sẻ
          </Text>
        </div>

        <Space>
          <Button size="small" onClick={() => applyQuickRange(7)}>
            7 ngày tới
          </Button>
          <Button size="small" onClick={() => applyQuickRange(14)}>
            14 ngày tới
          </Button>
        </Space>
      </div>

      <Row gutter={[12, 12]} style={{ marginTop: 14 }}>
        <Col xs={24} sm={8}>
          <Card
            size="small"
            style={{ borderRadius: 10, borderColor: "#E4E1D8" }}
          >
            <Statistic title="Tổng buổi dạy" value={stats.total} />
          </Card>
        </Col>
        <Col xs={12} sm={8}>
          <Card
            size="small"
            style={{ borderRadius: 10, borderColor: "#E4E1D8" }}
          >
            <Statistic
              title="Buổi lớp nhóm"
              value={stats.groupCount}
              valueStyle={{ color: "#5B8E7D" }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8}>
          <Card
            size="small"
            style={{ borderRadius: 10, borderColor: "#E4E1D8" }}
          >
            <Statistic
              title="Ca 1-on-1"
              value={stats.oneOnOneCount}
              valueStyle={{ color: "#D9885B" }}
            />
          </Card>
        </Col>
      </Row>

      <Card style={{ marginTop: 14, borderRadius: 12, borderColor: "#E4E1D8" }}>
        <Space wrap align="end" style={{ marginBottom: 16 }}>
          <div>
            <Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 4 }}
            >
              Từ ngày
            </Text>
            <DatePicker
              value={fromDate}
              onChange={(d) => setFromDate(d)}
              format="YYYY-MM-DD"
            />
          </div>

          <div>
            <Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 4 }}
            >
              Đến ngày
            </Text>
            <DatePicker
              value={toDate}
              onChange={(d) => setToDate(d)}
              format="YYYY-MM-DD"
            />
          </div>

          <div>
            <Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 4 }}
            >
              Loại lịch
            </Text>
            <Select
              allowClear
              placeholder="Tất cả loại"
              style={{ width: 155 }}
              value={loaiLich}
              onChange={(val) => setLoaiLich(val)}
              options={[
                { value: "NHOM", label: "Lớp nhóm" },
                { value: "1ON1", label: "Ca 1-on-1" },
              ]}
            />
          </div>

          <div>
            <Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 4 }}
            >
              Trạng thái buổi
            </Text>
            <Select
              allowClear
              placeholder="Tất cả trạng thái"
              style={{ width: 165 }}
              value={trangThai}
              onChange={(val) => setTrangThai(val)}
              options={[
                { value: "SAP_TOI", label: "Sắp tới" },
                { value: "DANG_HOAT_DONG", label: "Đang diễn ra" },
                { value: "HOAN_THANH", label: "Hoàn thành" },
                { value: "HUY", label: "Đã hủy" },
              ]}
            />
          </div>

          <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
            Làm mới
          </Button>
          <Button icon={<ClearOutlined />} onClick={handleResetFilters}>
            Đặt lại
          </Button>
        </Space>

        {isError ? (
          <Alert
            type="error"
            showIcon
            message="Không tải được lịch giảng dạy của huấn luyện viên"
          />
        ) : (
          <Table<HlvLichDayItem>
            rowKey="buoiHocId"
            loading={isLoading}
            columns={columns}
            dataSource={sessions}
            scroll={{ x: 820 }}
            pagination={{ pageSize: 10, showSizeChanger: true }}
            locale={{
              emptyText: (
                <Empty description="Không có buổi dạy nào trong khoảng lọc này" />
              ),
            }}
          />
        )}
      </Card>

      <Modal
        title={
          selectedSession
            ? `Điểm danh & Học viên — ${selectedSession.tenBuoiHoc} (${selectedSession.ngayHoc})`
            : "Điểm danh & Học viên"
        }
        open={!!selectedSession}
        onCancel={closeSessionModal}
        width={860}
        footer={[
          <Button key="close" type="primary" onClick={closeSessionModal}>
            Đóng
          </Button>,
        ]}
      >
        {selectedSession && (
          <>
            <Descriptions
              bordered
              column={2}
              size="small"
              style={{ marginBottom: 12 }}
            >
              <Descriptions.Item label="Khung giờ">
                {selectedSession.gioBatDau?.slice(0, 5)} –{" "}
                {selectedSession.gioKetThuc?.slice(0, 5)}
              </Descriptions.Item>
              <Descriptions.Item label="Loại buổi">
                {LOAI_LICH_LABEL[selectedSession.loaiLich] ??
                  selectedSession.loaiLich}
              </Descriptions.Item>
              <Descriptions.Item label="Phòng tập">
                {selectedSession.tenPhong || "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                {TRANG_THAI_CONFIG[selectedSession.trangThai]?.label ??
                  selectedSession.trangThai}
              </Descriptions.Item>
            </Descriptions>

            {selectedSession.trangThai !== "HUY" && (
              <div style={{ marginBottom: 12 }}>
                <Space wrap align="center">
                  <Text type="secondary">Trạng thái buổi khi lưu:</Text>
                  <Select
                    size="small"
                    style={{ width: 185 }}
                    value={nextSessionStatus}
                    onChange={(val) => setNextSessionStatus(val)}
                    options={[
                      { value: "AUTO", label: "Tự động (Đang diễn ra)" },
                      { value: "DANG_HOAT_DONG", label: "Đang diễn ra" },
                      { value: "HOAN_THANH", label: "Hoàn thành buổi" },
                    ]}
                  />
                </Space>
              </div>
            )}

            {selectedSession.trangThai === "HUY" && (
              <Alert
                type="warning"
                showIcon
                style={{ marginBottom: 12 }}
                message="Buổi học đã hủy nên không thể thực hiện điểm danh."
              />
            )}

            {selectedSession.danhSachHocVien?.length ? (
              <Table<HlvLichDayHocVienItem>
                rowKey="datLichId"
                size="small"
                pagination={false}
                dataSource={selectedSession.danhSachHocVien}
                columns={studentColumns}
              />
            ) : (
              <Empty description="Chưa có học viên nào đặt lịch buổi này" />
            )}
          </>
        )}
      </Modal>

      <TrainerHealthProfileModal
        hocVienId={healthTarget?.hocVienId ?? null}
        tenHocVien={healthTarget?.hoTen}
        onClose={() => setHealthTarget(null)}
      />
    </div>
  );
};

export default TrainerLichPage;
