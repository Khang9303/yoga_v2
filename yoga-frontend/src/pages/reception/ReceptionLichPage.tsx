import React, { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  DatePicker,
  Empty,
  InputNumber,
  Select,
  Space,
  Table,
  Tag,
  TimePicker,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import {
  ClearOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  useLeTanLich,
  useLeTanPhongTrong,
} from "../../hooks/useLeTanLichPhong";
import { useHlvOptions } from "../../hooks/useDatLich1On1";
import type {
  LeTanLichBuoiHocItem,
  LeTanPhongTrongItem,
} from "../../types/leTanLichPhong";

const { Title, Text } = Typography;

const getDefaultStartTime = (): Dayjs => dayjs().hour(9).minute(0).second(0);
const getDefaultEndTime = (): Dayjs => dayjs().hour(10).minute(0).second(0);

const ReceptionLichPage: React.FC = () => {
  // Bộ lọc lịch toàn phòng tập
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs());
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs().add(7, "day"));
  const [loaiLich, setLoaiLich] = useState<string | undefined>(undefined);
  const [hlvId, setHlvId] = useState<number | undefined>(undefined);
  const [phongId, setPhongId] = useState<number | undefined>(undefined);

  // Bộ lọc kiểm tra phòng trống
  const [checkDate, setCheckDate] = useState<Dayjs | null>(dayjs());
  const [checkStart, setCheckStart] = useState<Dayjs | null>(
    getDefaultStartTime(),
  );
  const [checkEnd, setCheckEnd] = useState<Dayjs | null>(getDefaultEndTime());
  const [minCapacity, setMinCapacity] = useState<number>(1);
  const [submittedRoomFilter, setSubmittedRoomFilter] = useState<{
    ngay: string;
    gioBatDau: string;
    gioKetThuc: string;
    soNguoi: number;
  } | null>(null);

  const { data: hlvList = [] } = useHlvOptions();

  const lichParams = useMemo(
    () => ({
      from: fromDate ? fromDate.format("YYYY-MM-DD") : undefined,
      to: toDate ? toDate.format("YYYY-MM-DD") : undefined,
      loaiLich,
      hlvId,
      phongId,
    }),
    [fromDate, toDate, loaiLich, hlvId, phongId],
  );

  const {
    data: sessions = [],
    isLoading: loadingSessions,
    isError: isSessionsError,
    refetch: refetchSessions,
  } = useLeTanLich(lichParams);

  const roomOptions = useMemo(() => {
    const map = new Map<number, { value: number; label: string }>();
    for (const s of sessions) {
      if (s.phongId && s.tenPhong && !map.has(s.phongId)) {
        map.set(s.phongId, { value: s.phongId, label: s.tenPhong });
      }
    }
    return Array.from(map.values());
  }, [sessions]);

  const {
    data: freeRooms = [],
    isLoading: loadingFreeRooms,
    isError: isFreeRoomsError,
  } = useLeTanPhongTrong(submittedRoomFilter);

  const handleResetScheduleFilters = () => {
    setFromDate(dayjs());
    setToDate(dayjs().add(7, "day"));
    setLoaiLich(undefined);
    setHlvId(undefined);
    setPhongId(undefined);
    setTimeout(() => {
      refetchSessions();
    }, 0);
    message.info("Đã đặt lại bộ lọc lịch tập");
  };

  const handleCheckRooms = () => {
    if (!checkDate || !checkStart || !checkEnd) {
      message.warning("Vui lòng chọn đầy đủ ngày, giờ bắt đầu và giờ kết thúc");
      return;
    }
    const startSec = checkStart.hour() * 3600 + checkStart.minute() * 60;
    const endSec = checkEnd.hour() * 3600 + checkEnd.minute() * 60;
    if (endSec <= startSec) {
      message.warning("Giờ kết thúc phải lớn hơn giờ bắt đầu");
      return;
    }
    setSubmittedRoomFilter({
      ngay: checkDate.format("YYYY-MM-DD"),
      gioBatDau: `${checkStart.format("HH:mm")}:00`,
      gioKetThuc: `${checkEnd.format("HH:mm")}:00`,
      soNguoi: minCapacity || 1,
    });
  };

  const handleResetRoomCheck = () => {
    setCheckDate(dayjs());
    setCheckStart(getDefaultStartTime());
    setCheckEnd(getDefaultEndTime());
    setMinCapacity(1);
    setSubmittedRoomFilter(null);
    message.info("Đã đặt lại khung giờ kiểm tra phòng");
  };

  const sessionColumns: ColumnsType<LeTanLichBuoiHocItem> = [
    {
      title: "Ngày & Khung giờ",
      key: "time",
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
      title: "Buổi học / Lớp",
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
      render: (type: string) => (
        <Tag color={type === "NHOM" ? "#3F6B5C" : "#1677FF"}>{type}</Tag>
      ),
    },
    {
      title: "HLV",
      dataIndex: "tenHlv",
      key: "tenHlv",
      render: (name: string | null) => name || "—",
    },
    {
      title: "Phòng tập",
      key: "room",
      render: (_, row) =>
        row.tenPhong ? (
          <span>
            {row.tenPhong}{" "}
            {typeof row.sucChuaPhong === "number"
              ? `(${row.sucChuaPhong} chỗ)`
              : ""}
          </span>
        ) : (
          "—"
        ),
    },
    {
      title: "Đã đặt",
      dataIndex: "soHocVienDaDat",
      key: "soHocVienDaDat",
      render: (cnt: number) => `${cnt ?? 0} HV`,
    },
    {
      title: "Trạng thái",
      dataIndex: "trangThai",
      key: "trangThai",
      render: (st: string) => {
        const color =
          st === "SAP_TOI"
            ? "#3F8F5B"
            : st === "DANG_DIEN_RA"
              ? "#1677FF"
              : st === "HUY"
                ? "#C8453B"
                : "#8A8F98";
        return <Tag color={color}>{st}</Tag>;
      },
    },
  ];

  const freeRoomColumns: ColumnsType<LeTanPhongTrongItem> = [
    {
      title: "Phòng tập",
      dataIndex: "tenPhong",
      key: "tenPhong",
      render: (name: string) => <Text strong>{name}</Text>,
    },
    {
      title: "Sức chứa",
      dataIndex: "sucChua",
      key: "sucChua",
      render: (cap: number) => <Tag color="#3F6B5C">{cap} người</Tag>,
    },
    {
      title: "Mô tả / Vị trí",
      dataIndex: "viTri",
      key: "viTri",
      render: (pos: string | null) => pos || "—",
    },
    {
      title: "Trạng thái",
      key: "status",
      render: () => <Tag color="#3F8F5B">Sẵn sàng / Trống lịch</Tag>,
    },
  ];

  return (
    <div style={{ padding: "8px 4px" }}>
      <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
        Lịch Tập Toàn Phòng Tập & Kiểm Tra Phòng Trống
      </Title>
      <Text style={{ color: "#5E6E69" }}>
        Theo dõi lịch lớp nhóm và ca 1-on-1 toàn trung tâm, đồng thời kiểm tra
        phòng trống theo khung giờ
      </Text>

      <Card style={{ marginTop: 16, borderRadius: 12, borderColor: "#E4E1D8" }}>
        <Title level={4} style={{ marginTop: 0, marginBottom: 12 }}>
          1. Lịch Tập Toàn Phòng Tập
        </Title>

        <Space wrap align="end" style={{ marginBottom: 16 }}>
          <div>
            <Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 4 }}
            >
              Từ ngày
            </Text>
            <DatePicker
              placeholder="Từ ngày"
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
              placeholder="Đến ngày"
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
              style={{ width: 150 }}
              value={loaiLich}
              onChange={(val) => setLoaiLich(val)}
              options={[
                { value: "NHOM", label: "Lớp nhóm (NHOM)" },
                { value: "1ON1", label: "Ca 1-on-1 (1ON1)" },
              ]}
            />
          </div>

          <div>
            <Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 4 }}
            >
              Huấn luyện viên
            </Text>
            <Select
              allowClear
              showSearch
              placeholder="Tất cả HLV"
              style={{ width: 200 }}
              value={hlvId}
              onChange={(val) => setHlvId(val)}
              filterOption={(input, option) =>
                String(option?.label ?? "")
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
              options={hlvList.map((h) => {
                const id = h.hlvId ?? h.id;
                const name = h.hoTen ?? h.tenHlv ?? `HLV #${id}`;
                return { value: id, label: name };
              })}
            />
          </div>

          <div>
            <Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 4 }}
            >
              Phòng tập
            </Text>
            <Select
              allowClear
              placeholder="Tất cả phòng"
              style={{ width: 190 }}
              value={phongId}
              onChange={(val) => setPhongId(val)}
              options={roomOptions}
            />
          </div>

          <Button icon={<ReloadOutlined />} onClick={() => refetchSessions()}>
            Làm mới
          </Button>
          <Button icon={<ClearOutlined />} onClick={handleResetScheduleFilters}>
            Đặt lại bộ lọc
          </Button>
        </Space>

        {isSessionsError ? (
          <Alert
            type="error"
            showIcon
            message="Không tải được lịch tập toàn phòng tập"
          />
        ) : (
          <Table<LeTanLichBuoiHocItem>
            rowKey="buoiHocId"
            loading={loadingSessions}
            columns={sessionColumns}
            dataSource={sessions}
            pagination={{ pageSize: 10 }}
            locale={{
              emptyText: (
                <Empty description="Không có buổi học nào khớp bộ lọc" />
              ),
            }}
          />
        )}
      </Card>

      <Card style={{ marginTop: 16, borderRadius: 12, borderColor: "#E4E1D8" }}>
        <Title level={4} style={{ marginTop: 0, marginBottom: 12 }}>
          2. Kiểm Tra Phòng Trống Theo Khung Giờ
        </Title>

        <Space wrap align="end" style={{ marginBottom: 16 }}>
          <div>
            <Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 4 }}
            >
              Ngày tập
            </Text>
            <DatePicker
              value={checkDate}
              onChange={(d) => setCheckDate(d)}
              format="YYYY-MM-DD"
            />
          </div>

          <div>
            <Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 4 }}
            >
              Giờ bắt đầu
            </Text>
            <TimePicker
              format="HH:mm"
              minuteStep={15}
              value={checkStart}
              onChange={(t) => setCheckStart(t)}
            />
          </div>

          <div>
            <Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 4 }}
            >
              Giờ kết thúc
            </Text>
            <TimePicker
              format="HH:mm"
              minuteStep={15}
              value={checkEnd}
              onChange={(t) => setCheckEnd(t)}
            />
          </div>

          <div>
            <Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 4 }}
            >
              Sức chứa tối thiểu
            </Text>
            <InputNumber
              min={1}
              max={100}
              value={minCapacity}
              onChange={(v) => setMinCapacity(Number(v || 1))}
              addonBefore="≥"
              style={{ width: 120 }}
            />
          </div>

          <Button
            type="primary"
            icon={<SearchOutlined />}
            loading={loadingFreeRooms}
            onClick={handleCheckRooms}
          >
            Kiểm tra phòng trống
          </Button>
          <Button icon={<ClearOutlined />} onClick={handleResetRoomCheck}>
            Đặt lại
          </Button>
        </Space>

        {isFreeRoomsError ? (
          <Alert
            type="error"
            showIcon
            message="Không kiểm tra được danh sách phòng trống"
          />
        ) : !submittedRoomFilter ? (
          <Alert
            type="info"
            showIcon
            message="Chọn ngày, khung giờ và sức chứa rồi bấm Kiểm tra phòng trống"
          />
        ) : (
          <Table<LeTanPhongTrongItem>
            rowKey="phongId"
            loading={loadingFreeRooms}
            columns={freeRoomColumns}
            dataSource={freeRooms}
            pagination={false}
            locale={{
              emptyText: (
                <Empty description="Không có phòng trống phù hợp khung giờ này" />
              ),
            }}
          />
        )}
      </Card>
    </div>
  );
};

export default ReceptionLichPage;
