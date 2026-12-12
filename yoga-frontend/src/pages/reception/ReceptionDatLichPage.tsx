import React, { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  DatePicker,
  Descriptions,
  Empty,
  Result,
  Select,
  Space,
  Tabs,
  Tag,
  Typography,
  message,
} from "antd";
import type { Dayjs } from "dayjs";
import { useLeTanHocVien } from "../../hooks/useLeTanHocVien";
import {
  useCreateLeTanDangKyLop,
  useCreateLeTanDatLich1On1,
  useGroupClassesForReception,
} from "../../hooks/useLeTanDatLich";
import {
  use1On1Courses,
  useHlvOptions,
  useKhungGioRanh,
} from "../../hooks/useDatLich1On1";
import type { DangKyLopResponse } from "../../types/hocVienDangKy";
import type { DatLich1On1Response } from "../../types/datLich1On1";

const { Title, Text } = Typography;

const formatVnd = (amount: number): string =>
  `${Number(amount || 0).toLocaleString("vi-VN")} đ`;

const ReceptionDatLichPage: React.FC = () => {
  const [selectedHocVienId, setSelectedHocVienId] = useState<number | null>(
    null,
  );

  // State tab lớp nhóm
  const [selectedLopHocId, setSelectedLopHocId] = useState<number | null>(null);
  const [groupResult, setGroupResult] = useState<DangKyLopResponse | null>(
    null,
  );

  // State tab 1-on-1
  const [selectedKhoaHoc1On1Id, setSelectedKhoaHoc1On1Id] = useState<
    number | null
  >(null);
  const [selectedHlvId, setSelectedHlvId] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [oneOnOneResult, setOneOnOneResult] =
    useState<DatLich1On1Response | null>(null);

  const { data: students = [], isLoading: loadingStudents } =
    useLeTanHocVien("");
  const { data: groupCourses = [], isLoading: loadingGroupCourses } =
    useGroupClassesForReception();
  const { data: courses1On1 = [], isLoading: loadingCourses1On1 } =
    use1On1Courses();
  const { data: hlvList = [], isLoading: loadingHlv } = useHlvOptions();

  const dateStr = selectedDate ? selectedDate.format("YYYY-MM-DD") : null;
  const {
    data: slots = [],
    isLoading: loadingSlots,
    refetch: refetchSlots,
  } = useKhungGioRanh(selectedHlvId, dateStr, 60);

  const groupMutation = useCreateLeTanDangKyLop();
  const oneOnOneMutation = useCreateLeTanDatLich1On1();

  const openClassOptions = useMemo(() => {
    const opts: Array<{
      value: number;
      label: string;
      giaTien: number;
      conLai?: number;
    }> = [];
    for (const course of groupCourses) {
      const classes = course.lopDangMo ?? [];
      for (const cls of classes) {
        const classId = cls.lopHocId ?? cls.id;
        if (!classId) continue;
        const remainText =
          typeof cls.conLai === "number" ? ` • Còn ${cls.conLai} chỗ` : "";
        opts.push({
          value: classId,
          label: `${cls.tenLop} (${course.tenKhoaHoc}) • ${cls.gioBatDau?.slice(0, 5)}–${cls.gioKetThuc?.slice(0, 5)}${remainText}`,
          giaTien: course.giaTien ?? 0,
          conLai: cls.conLai,
        });
      }
    }
    return opts;
  }, [groupCourses]);

  const handleBookGroup = async () => {
    if (!selectedHocVienId || !selectedLopHocId) {
      message.warning("Vui lòng chọn học viên và lớp học");
      return;
    }
    try {
      const res = await groupMutation.mutateAsync({
        hocVienId: selectedHocVienId,
        lopHocId: selectedLopHocId,
      });
      setGroupResult(res);
      message.success("Đăng ký lớp nhóm tại quầy thành công");
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      message.error(
        e?.response?.data?.message || "Không thể đăng ký lớp nhóm tại quầy",
      );
    }
  };

  const handleBook1On1 = async () => {
    if (
      !selectedHocVienId ||
      !selectedKhoaHoc1On1Id ||
      !selectedHlvId ||
      !dateStr ||
      !selectedSlot
    ) {
      message.warning(
        "Vui lòng chọn học viên, khóa học 1-on-1, HLV, ngày và khung giờ",
      );
      return;
    }
    try {
      const res = await oneOnOneMutation.mutateAsync({
        hocVienId: selectedHocVienId,
        khoaHocId: selectedKhoaHoc1On1Id,
        hlvId: selectedHlvId,
        ngay: dateStr,
        gioBatDau:
          selectedSlot.length === 5 ? `${selectedSlot}:00` : selectedSlot,
        doDaiPhut: 60,
      });
      setOneOnOneResult(res);
      message.success(res.thongDiep || "Đặt lịch 1-on-1 tại quầy thành công");
    } catch (err: unknown) {
      const e = err as {
        response?: { status?: number; data?: { message?: string } };
      };
      const status = e?.response?.status;
      const msg =
        e?.response?.data?.message || "Không thể đặt lịch 1-on-1 tại quầy";
      if (status === 409) {
        message.warning(`${msg} — Đang tải lại khung giờ rảnh.`);
        setSelectedSlot(null);
        refetchSlots();
      } else {
        message.error(msg);
      }
    }
  };

  return (
    <div style={{ padding: "8px 4px" }}>
      <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
        Đặt Lịch Tại Quầy
      </Title>
      <Text style={{ color: "#5E6E69" }}>
        Chọn học viên trước, sau đó đăng ký lớp nhóm hoặc đặt ca 1-on-1 với đầy
        đủ kiểm tra xung đột và tự gán phòng
      </Text>

      <Card style={{ marginTop: 16, borderRadius: 12, borderColor: "#E4E1D8" }}>
        <div style={{ marginBottom: 20 }}>
          <Text strong style={{ display: "block", marginBottom: 8 }}>
            Bước 0: Chọn học viên
          </Text>
          <Select
            showSearch
            allowClear
            loading={loadingStudents}
            placeholder="Tìm và chọn học viên theo tên hoặc email..."
            style={{ width: "100%", maxWidth: 520 }}
            value={selectedHocVienId}
            onChange={(val) => {
              setSelectedHocVienId(val ?? null);
              setGroupResult(null);
              setOneOnOneResult(null);
            }}
            filterOption={(input, option) =>
              String(option?.label ?? "")
                .toLowerCase()
                .includes(input.toLowerCase())
            }
            options={students.map((s) => ({
              value: s.hocVienId,
              label: `${s.hoTen} (${s.email}) — Còn ${s.tongBuoiConLai} buổi`,
            }))}
          />
        </div>

        {!selectedHocVienId ? (
          <Alert
            type="info"
            showIcon
            message="Vui lòng chọn một học viên ở trên để bắt đầu đặt lịch tại quầy"
          />
        ) : (
          <Tabs
            defaultActiveKey="1on1"
            items={[
              {
                key: "1on1",
                label: "Đặt lịch 1-on-1",
                children: (
                  <Space
                    direction="vertical"
                    size="large"
                    style={{ width: "100%" }}
                  >
                    <div>
                      <Text
                        strong
                        style={{ display: "block", marginBottom: 8 }}
                      >
                        Chọn gói / khóa học 1-on-1
                      </Text>
                      <Select
                        loading={loadingCourses1On1}
                        placeholder="Chọn khóa học 1-on-1"
                        style={{ width: "100%", maxWidth: 480 }}
                        value={selectedKhoaHoc1On1Id}
                        onChange={(val) => setSelectedKhoaHoc1On1Id(val)}
                        options={courses1On1.map((c) => {
                          const id = c.khoaHocId ?? c.id;
                          return {
                            value: id,
                            label: `${c.tenKhoaHoc} (${c.tongSoBuoi} buổi - ${formatVnd(c.giaTien)})`,
                          };
                        })}
                      />
                    </div>

                    <div>
                      <Text
                        strong
                        style={{ display: "block", marginBottom: 8 }}
                      >
                        Chọn huấn luyện viên
                      </Text>
                      <Select
                        loading={loadingHlv}
                        placeholder="Chọn HLV"
                        style={{ width: "100%", maxWidth: 480 }}
                        value={selectedHlvId}
                        onChange={(val) => {
                          setSelectedHlvId(val);
                          setSelectedSlot(null);
                        }}
                        options={hlvList.map((h) => {
                          const id = h.hlvId ?? h.id;
                          const name = h.hoTen ?? h.tenHlv ?? `HLV #${id}`;
                          return { value: id, label: name };
                        })}
                      />
                    </div>

                    <div>
                      <Text
                        strong
                        style={{ display: "block", marginBottom: 8 }}
                      >
                        Chọn ngày & khung giờ rảnh
                      </Text>
                      <Space wrap style={{ marginBottom: 12 }}>
                        <DatePicker
                          value={selectedDate}
                          onChange={(d) => {
                            setSelectedDate(d);
                            setSelectedSlot(null);
                          }}
                          format="YYYY-MM-DD"
                        />
                      </Space>

                      <div>
                        {!selectedHlvId || !dateStr ? (
                          <Text type="secondary">
                            Chọn HLV và ngày để xem khung giờ rảnh
                          </Text>
                        ) : loadingSlots ? (
                          <Text type="secondary">
                            Đang tải khung giờ rảnh...
                          </Text>
                        ) : slots.length === 0 ? (
                          <Empty description="Không có khung giờ rảnh" />
                        ) : (
                          <Space wrap>
                            {slots.map((slot) => {
                              const sLabel = slot.gioBatDau.slice(0, 5);
                              const eLabel = slot.gioKetThuc.slice(0, 5);
                              const active = selectedSlot === sLabel;
                              return (
                                <Button
                                  key={sLabel}
                                  type={active ? "primary" : "default"}
                                  onClick={() => setSelectedSlot(sLabel)}
                                >
                                  {sLabel} – {eLabel}
                                </Button>
                              );
                            })}
                          </Space>
                        )}
                      </div>
                    </div>

                    <Button
                      type="primary"
                      loading={oneOnOneMutation.isPending}
                      disabled={
                        !selectedKhoaHoc1On1Id ||
                        !selectedHlvId ||
                        !dateStr ||
                        !selectedSlot
                      }
                      onClick={handleBook1On1}
                    >
                      Xác nhận đặt 1-on-1 tại quầy
                    </Button>

                    {oneOnOneResult && (
                      <Result
                        status="success"
                        title={oneOnOneResult.thongDiep}
                        subTitle={`Mã đặt lịch #${oneOnOneResult.datLichId} • Phòng: ${oneOnOneResult.tenPhong}`}
                      >
                        <Descriptions bordered column={1} size="small">
                          <Descriptions.Item label="Mã đăng ký / giữ chỗ">
                            #DK{oneOnOneResult.dangKyId} (
                            {oneOnOneResult.trangThaiDangKy})
                          </Descriptions.Item>
                          <Descriptions.Item label="HLV">
                            {oneOnOneResult.tenHlv}
                          </Descriptions.Item>
                          <Descriptions.Item label="Thời gian">
                            {oneOnOneResult.ngayHoc} •{" "}
                            {oneOnOneResult.gioBatDau?.slice(0, 5)} –{" "}
                            {oneOnOneResult.gioKetThuc?.slice(0, 5)}
                          </Descriptions.Item>
                          <Descriptions.Item label="Số tiền">
                            {formatVnd(oneOnOneResult.soTienCanThanhToan)}
                          </Descriptions.Item>
                        </Descriptions>
                      </Result>
                    )}
                  </Space>
                ),
              },
              {
                key: "group",
                label: "Đăng ký lớp nhóm",
                children: (
                  <Space
                    direction="vertical"
                    size="large"
                    style={{ width: "100%" }}
                  >
                    <div>
                      <Text
                        strong
                        style={{ display: "block", marginBottom: 8 }}
                      >
                        Chọn lớp nhóm đang mở
                      </Text>
                      <Select
                        loading={loadingGroupCourses}
                        placeholder="Chọn lớp nhóm"
                        style={{ width: "100%", maxWidth: 560 }}
                        value={selectedLopHocId}
                        onChange={(val) => setSelectedLopHocId(val)}
                        options={openClassOptions.map((o) => ({
                          value: o.value,
                          label: o.label,
                        }))}
                      />
                    </div>

                    <Button
                      type="primary"
                      loading={groupMutation.isPending}
                      disabled={!selectedLopHocId}
                      onClick={handleBookGroup}
                    >
                      Giữ chỗ lớp nhóm tại quầy
                    </Button>

                    {groupResult && (
                      <Descriptions bordered column={1} size="small">
                        <Descriptions.Item label="Mã đăng ký">
                          <Tag color="#3F6B5C">#DK{groupResult.dangKyId}</Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="Lớp học">
                          {groupResult.tenLop}
                        </Descriptions.Item>
                        <Descriptions.Item label="Trạng thái">
                          <Tag color="#D89614">
                            {groupResult.trangThaiDangKy}
                          </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="Số tiền">
                          {formatVnd(groupResult.soTien)}
                        </Descriptions.Item>
                        <Descriptions.Item label="Nội dung CK">
                          <Text code>{groupResult.noiDungChuyenKhoan}</Text>
                        </Descriptions.Item>
                      </Descriptions>
                    )}
                  </Space>
                ),
              },
            ]}
          />
        )}
      </Card>
    </div>
  );
};

export default ReceptionDatLichPage;
