import React, { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Calendar,
  Card,
  DatePicker,
  Descriptions,
  Empty,
  Modal,
  Popconfirm,
  Segmented,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import type { CalendarProps } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { EyeOutlined, ReloadOutlined } from "@ant-design/icons";
import { useHocVienLich } from "../../hooks/useHocVienLichGoi";
import {
  useCancelDatLich1On1,
  useHlvOptions,
  useKhungGioRanh,
  useRescheduleDatLich1On1,
} from "../../hooks/useDatLich1On1";
import type { HocVienLichBuoiResponse } from "../../types/hocVienLichGoi";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const StudentLichPage: React.FC = () => {
  const [viewMode, setViewMode] = useState<"table" | "calendar">("table");
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([
    null,
    null,
  ]);
  const [selectedSession, setSelectedSession] =
    useState<HocVienLichBuoiResponse | null>(null);

  // State modal đổi lịch 1-on-1
  const [rescheduleTarget, setRescheduleTarget] =
    useState<HocVienLichBuoiResponse | null>(null);
  const [newHlvId, setNewHlvId] = useState<number | null>(null);
  const [newDate, setNewDate] = useState<Dayjs | null>(null);
  const [newSlot, setNewSlot] = useState<string | null>(null);

  const fromStr = dateRange[0] ? dateRange[0].format("YYYY-MM-DD") : undefined;
  const toStr = dateRange[1] ? dateRange[1].format("YYYY-MM-DD") : undefined;

  const {
    data = [],
    isLoading,
    isError,
    refetch,
  } = useHocVienLich(fromStr, toStr);

  const { data: hlvList = [] } = useHlvOptions();
  const newDateStr = newDate ? newDate.format("YYYY-MM-DD") : null;
  const { data: newSlots = [], isLoading: loadingNewSlots } = useKhungGioRanh(
    newHlvId,
    newDateStr,
    60,
  );

  const cancelMutation = useCancelDatLich1On1();
  const rescheduleMutation = useRescheduleDatLich1On1();

  const byDateMap = useMemo(() => {
    const map = new Map<string, HocVienLichBuoiResponse[]>();
    for (const item of data) {
      const key = item.ngayHoc;
      const arr = map.get(key) ?? [];
      arr.push(item);
      map.set(key, arr);
    }
    return map;
  }, [data]);

  const canModify1On1 = (row: HocVienLichBuoiResponse): boolean =>
    row.loaiBuoi === "1ON1" &&
    row.trangThaiBuoi === "SAP_TOI" &&
    row.trangThaiDatLich === "DA_DAT";

  const handleCancel1On1 = async (row: HocVienLichBuoiResponse) => {
    try {
      const res = await cancelMutation.mutateAsync(row.datLichId);
      message.success(res.thongDiep || "Đã hủy lịch 1-on-1 thành công");
      setSelectedSession(null);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      message.error(e?.response?.data?.message || "Không thể hủy lịch");
    }
  };

  const openRescheduleModal = (row: HocVienLichBuoiResponse) => {
    setSelectedSession(null);
    setRescheduleTarget(row);
    setNewHlvId(null);
    setNewDate(null);
    setNewSlot(null);
  };

  const handleConfirmReschedule = async () => {
    if (!rescheduleTarget || !newHlvId || !newDateStr || !newSlot) {
      message.warning("Vui lòng chọn HLV, ngày và khung giờ rảnh mới");
      return;
    }
    try {
      const res = await rescheduleMutation.mutateAsync({
        datLichId: rescheduleTarget.datLichId,
        payload: {
          hlvId: newHlvId,
          ngay: newDateStr,
          gioBatDau: newSlot.length === 5 ? `${newSlot}:00` : newSlot,
          doDaiPhut: 60,
        },
      });
      message.success(res.thongDiep || "Đã đổi lịch 1-on-1 thành công");
      setRescheduleTarget(null);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      message.error(e?.response?.data?.message || "Không thể đổi lịch");
    }
  };

  const dateCellRender: CalendarProps<Dayjs>["cellRender"] = (
    current,
    info,
  ) => {
    if (info.type !== "date") return info.originNode;
    const key = current.format("YYYY-MM-DD");
    const sessions = byDateMap.get(key);
    if (!sessions || sessions.length === 0) return info.originNode;

    return (
      <div style={{ fontSize: 11 }}>
        {sessions.map((s) => (
          <Tag
            key={s.datLichId}
            color={s.loaiBuoi === "1ON1" ? "#D9885B" : "#3F6B5C"}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedSession(s);
            }}
            style={{
              display: "block",
              marginBottom: 2,
              overflow: "hidden",
              textOverflow: "ellipsis",
              cursor: "pointer",
            }}
          >
            {s.gioBatDau?.slice(0, 5)} {s.tenLop}
          </Tag>
        ))}
      </div>
    );
  };

  const columns: ColumnsType<HocVienLichBuoiResponse> = [
    {
      title: "Ngày & Giờ tập",
      key: "thoiGian",
      render: (_, row) => (
        <div>
          <Text strong>{row.ngayHoc}</Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {row.gioBatDau?.slice(0, 5)} – {row.gioKetThuc?.slice(0, 5)}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Lớp / Khóa học",
      key: "lop",
      render: (_, row) => (
        <div>
          <Text strong style={{ color: "#3F6B5C" }}>
            {row.tenLop}
          </Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {row.tenKhoaHoc}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Hình thức",
      dataIndex: "loaiBuoi",
      key: "loaiBuoi",
      render: (loai: string) => (
        <Tag color={loai === "1ON1" ? "#D9885B" : "#5B8E7D"}>
          {loai === "1ON1" ? "1-on-1" : "Lớp nhóm"}
        </Tag>
      ),
    },
    {
      title: "HLV & Phòng",
      key: "hlvPhong",
      render: (_, row) => (
        <div>
          <div>{row.tenHlv}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {row.tenPhong}
          </Text>
        </div>
      ),
    },
    {
      title: "Trạng thái buổi",
      dataIndex: "trangThaiBuoi",
      key: "trangThaiBuoi",
      render: (st: string) => {
        const color =
          st === "HOAN_THANH"
            ? "#3F8F5B"
            : st === "SAP_TOI"
              ? "#3F6B5C"
              : "#8A8F98";
        return <Tag color={color}>{st}</Tag>;
      },
    },
    {
      title: "Thao tác",
      key: "actions",
      align: "right",
      render: (_, row) => (
        <Space onClick={(e) => e.stopPropagation()}>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => setSelectedSession(row)}
          >
            Xem
          </Button>
          {canModify1On1(row) && (
            <>
              <Button size="small" onClick={() => openRescheduleModal(row)}>
                Đổi lịch
              </Button>
              <Popconfirm
                title="Hủy lịch 1-on-1 này?"
                description="Ca 1-on-1 sẽ được hủy và chưa trừ buổi vì chưa điểm danh."
                okText="Xác nhận hủy"
                cancelText="Giữ lịch"
                onConfirm={() => handleCancel1On1(row)}
              >
                <Button size="small" danger loading={cancelMutation.isPending}>
                  Hủy
                </Button>
              </Popconfirm>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: "8px 4px" }}>
      <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
        Thời Khóa Biểu Của Tôi
      </Title>
      <Text style={{ color: "#5E6E69" }}>
        Nhấn vào buổi học để xem chi tiết; với ca 1-on-1 sắp tới bạn có thể hủy
        hoặc đổi khung giờ
      </Text>

      <Card style={{ marginTop: 16, borderRadius: 12, borderColor: "#E4E1D8" }}>
        <Space
          wrap
          style={{
            marginBottom: 16,
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <Space wrap>
            <Segmented
              value={viewMode}
              onChange={(val) => setViewMode(val as "table" | "calendar")}
              options={[
                { label: "Danh sách", value: "table" },
                { label: "Lịch tháng", value: "calendar" },
              ]}
            />
            <RangePicker
              value={dateRange}
              onChange={(vals) =>
                setDateRange([vals?.[0] ?? null, vals?.[1] ?? null])
              }
              format="YYYY-MM-DD"
              placeholder={["Từ ngày", "Đến ngày"]}
            />
            <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
              Làm mới
            </Button>
          </Space>
        </Space>

        {isError ? (
          <Alert
            type="error"
            showIcon
            message="Không tải được thời khóa biểu của bạn"
          />
        ) : viewMode === "calendar" ? (
          <Calendar cellRender={dateCellRender} defaultValue={dayjs()} />
        ) : (
          <Table<HocVienLichBuoiResponse>
            rowKey="datLichId"
            loading={isLoading}
            columns={columns}
            dataSource={data}
            pagination={{ pageSize: 10 }}
            onRow={(record) => ({
              onClick: () => setSelectedSession(record),
              style: { cursor: "pointer" },
            })}
            locale={{
              emptyText: (
                <Empty description="Chưa có buổi tập nào trong lịch" />
              ),
            }}
          />
        )}
      </Card>

      {/* Modal chi tiết buổi tập */}
      <Modal
        title="Chi Tiết Buổi Tập"
        open={!!selectedSession}
        onCancel={() => setSelectedSession(null)}
        footer={[
          selectedSession && canModify1On1(selectedSession) && (
            <Button
              key="reschedule"
              onClick={() => openRescheduleModal(selectedSession)}
            >
              Đổi lịch 1-on-1
            </Button>
          ),
          selectedSession && canModify1On1(selectedSession) && (
            <Popconfirm
              key="cancel-pop"
              title="Hủy lịch 1-on-1 này?"
              okText="Xác nhận hủy"
              cancelText="Đóng"
              onConfirm={() => handleCancel1On1(selectedSession)}
            >
              <Button danger loading={cancelMutation.isPending}>
                Hủy lịch
              </Button>
            </Popconfirm>
          ),
          <Button
            key="close"
            type="primary"
            onClick={() => setSelectedSession(null)}
          >
            Đóng
          </Button>,
        ].filter(Boolean)}
      >
        {selectedSession && (
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="Khóa học">
              <Text strong>{selectedSession.tenKhoaHoc}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Lớp / Tên buổi">
              {selectedSession.tenLop}
            </Descriptions.Item>
            <Descriptions.Item label="Hình thức">
              <Tag
                color={
                  selectedSession.loaiBuoi === "1ON1" ? "#D9885B" : "#5B8E7D"
                }
              >
                {selectedSession.loaiBuoi === "1ON1"
                  ? "Yoga 1-on-1"
                  : "Lớp nhóm"}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Ngày tập">
              <Text strong>{selectedSession.ngayHoc}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Khung giờ">
              {selectedSession.gioBatDau?.slice(0, 5)} –{" "}
              {selectedSession.gioKetThuc?.slice(0, 5)}
            </Descriptions.Item>
            <Descriptions.Item label="Huấn luyện viên">
              {selectedSession.tenHlv}
            </Descriptions.Item>
            <Descriptions.Item label="Phòng tập">
              {selectedSession.tenPhong}
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái buổi học">
              <Tag
                color={
                  selectedSession.trangThaiBuoi === "HOAN_THANH"
                    ? "#3F8F5B"
                    : selectedSession.trangThaiBuoi === "SAP_TOI"
                      ? "#3F6B5C"
                      : "#8A8F98"
                }
              >
                {selectedSession.trangThaiBuoi}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái đặt lịch">
              <Tag>{selectedSession.trangThaiDatLich}</Tag>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      {/* Modal đổi lịch 1-on-1 */}
      <Modal
        title={`Đổi Lịch 1-on-1 (#${rescheduleTarget?.datLichId ?? ""})`}
        open={!!rescheduleTarget}
        onCancel={() => setRescheduleTarget(null)}
        onOk={handleConfirmReschedule}
        okText="Xác nhận đổi lịch"
        cancelText="Hủy bỏ"
        confirmLoading={rescheduleMutation.isPending}
      >
        <Space direction="vertical" size="middle" style={{ width: "100%" }}>
          <div>
            <Text strong style={{ display: "block", marginBottom: 6 }}>
              Chọn huấn luyện viên
            </Text>
            <Select
              placeholder="Chọn HLV"
              style={{ width: "100%" }}
              value={newHlvId}
              onChange={(val) => {
                setNewHlvId(val);
                setNewSlot(null);
              }}
              options={hlvList.map((h) => {
                const id = h.hlvId ?? h.id;
                const name = h.hoTen ?? h.tenHlv ?? `HLV #${id}`;
                return { value: id, label: name };
              })}
            />
          </div>

          <div>
            <Text strong style={{ display: "block", marginBottom: 6 }}>
              Chọn ngày mới
            </Text>
            <DatePicker
              style={{ width: "100%" }}
              value={newDate}
              onChange={(d) => {
                setNewDate(d);
                setNewSlot(null);
              }}
              format="YYYY-MM-DD"
            />
          </div>

          <div>
            <Text strong style={{ display: "block", marginBottom: 6 }}>
              Chọn khung giờ rảnh mới
            </Text>
            {!newHlvId || !newDateStr ? (
              <Text type="secondary">
                Chọn HLV và ngày để xem khung giờ rảnh
              </Text>
            ) : loadingNewSlots ? (
              <Text type="secondary">Đang tải khung giờ rảnh...</Text>
            ) : newSlots.length === 0 ? (
              <Empty description="Không có khung giờ rảnh" />
            ) : (
              <Space wrap>
                {newSlots.map((slot) => {
                  const sLabel = slot.gioBatDau.slice(0, 5);
                  const eLabel = slot.gioKetThuc.slice(0, 5);
                  const active = newSlot === sLabel;
                  return (
                    <Button
                      key={sLabel}
                      type={active ? "primary" : "default"}
                      onClick={() => setNewSlot(sLabel)}
                    >
                      {sLabel} – {eLabel}
                    </Button>
                  );
                })}
              </Space>
            )}
          </div>
        </Space>
      </Modal>
    </div>
  );
};

export default StudentLichPage;
