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
  Steps,
  Tag,
  Typography,
  message,
} from "antd";
import type { Dayjs } from "dayjs";
import { useNavigate } from "react-router-dom";
import {
  use1On1Courses,
  useCreateDatLich1On1,
  useHlvOptions,
  useKhungGioRanh,
} from "../../hooks/useDatLich1On1";
import type { DatLich1On1Response } from "../../types/datLich1On1";

const { Title, Text } = Typography;

const formatVnd = (amount: number): string =>
  `${Number(amount || 0).toLocaleString("vi-VN")} đ`;

const StudentDatLich1On1Page: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [selectedKhoaHocId, setSelectedKhoaHocId] = useState<number | null>(
    null,
  );
  const [selectedHlvId, setSelectedHlvId] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookingResult, setBookingResult] =
    useState<DatLich1On1Response | null>(null);
  const [conflictMsg, setConflictMsg] = useState<string | null>(null);

  const {
    data: courses = [],
    isLoading: loadingCourses,
    isError: errorCourses,
  } = use1On1Courses();

  const {
    data: hlvList = [],
    isLoading: loadingHlv,
    isError: errorHlv,
  } = useHlvOptions();

  const dateStr = selectedDate ? selectedDate.format("YYYY-MM-DD") : null;

  const {
    data: slots = [],
    isLoading: loadingSlots,
    isError: errorSlots,
    refetch: refetchSlots,
  } = useKhungGioRanh(selectedHlvId, dateStr, 60);

  const bookingMutation = useCreateDatLich1On1();

  const chosenCourse = useMemo(
    () =>
      courses.find((c) => (c.khoaHocId ?? c.id) === selectedKhoaHocId) ?? null,
    [courses, selectedKhoaHocId],
  );

  const chosenHlv = useMemo(
    () => hlvList.find((h) => (h.hlvId ?? h.id) === selectedHlvId) ?? null,
    [hlvList, selectedHlvId],
  );

  const handleConfirmBooking = async () => {
    if (!selectedKhoaHocId || !selectedHlvId || !dateStr || !selectedSlot) {
      message.warning("Vui lòng chọn đầy đủ khóa học 1-on-1, HLV, ngày và giờ");
      return;
    }
    setConflictMsg(null);
    try {
      const res = await bookingMutation.mutateAsync({
        khoaHocId: selectedKhoaHocId,
        hlvId: selectedHlvId,
        ngay: dateStr,
        gioBatDau:
          selectedSlot.length === 5 ? `${selectedSlot}:00` : selectedSlot,
        doDaiPhut: 60,
      });
      setBookingResult(res);
      setCurrentStep(3);
      message.success(res.thongDiep || "Đặt lịch 1-on-1 thành công");
    } catch (err: unknown) {
      const e = err as {
        response?: { status?: number; data?: { message?: string } };
      };
      const status = e?.response?.status;
      const msg =
        e?.response?.data?.message || "Không thể đặt lịch, vui lòng thử lại";
      if (status === 409) {
        setConflictMsg(msg);
        setSelectedSlot(null);
        setCurrentStep(1);
        refetchSlots();
      } else {
        message.error(msg);
      }
    }
  };

  const resetWizard = () => {
    setBookingResult(null);
    setConflictMsg(null);
    setSelectedSlot(null);
    setCurrentStep(0);
  };

  return (
    <div style={{ padding: "8px 4px" }}>
      <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
        Đặt Lịch Tập 1-on-1
      </Title>
      <Text style={{ color: "#5E6E69" }}>
        Chọn khóa học 1-on-1, huấn luyện viên, ngày tập và khung giờ rảnh để hệ
        thống tự động gán phòng trống
      </Text>

      <Card style={{ marginTop: 16, borderRadius: 12, borderColor: "#E4E1D8" }}>
        <Steps
          current={currentStep}
          style={{ marginBottom: 24 }}
          items={[
            { title: "Chọn gói & HLV" },
            { title: "Ngày & Khung giờ" },
            { title: "Xác nhận" },
            { title: "Hoàn tất" },
          ]}
        />

        {conflictMsg && (
          <Alert
            type="warning"
            showIcon
            closable
            onClose={() => setConflictMsg(null)}
            style={{ marginBottom: 16 }}
            message={conflictMsg}
            description="Danh sách khung giờ rảnh đã được làm mới, vui lòng chọn khung giờ khác."
          />
        )}

        {(errorCourses || errorHlv) && (
          <Alert
            type="error"
            showIcon
            style={{ marginBottom: 16 }}
            message="Không tải được danh sách khóa học 1-on-1 hoặc huấn luyện viên"
          />
        )}

        {currentStep === 0 && (
          <Space direction="vertical" size="large" style={{ width: "100%" }}>
            <div>
              <Text strong style={{ display: "block", marginBottom: 8 }}>
                1. Chọn gói / khóa học 1-on-1
              </Text>
              <Select
                loading={loadingCourses}
                placeholder="Chọn khóa học 1-on-1"
                style={{ width: "100%", maxWidth: 480 }}
                value={selectedKhoaHocId}
                onChange={(val) => setSelectedKhoaHocId(val)}
                options={courses.map((c) => {
                  const id = c.khoaHocId ?? c.id;
                  return {
                    value: id,
                    label: `${c.tenKhoaHoc} (${c.tongSoBuoi} buổi - ${formatVnd(c.giaTien)})`,
                  };
                })}
              />
            </div>

            <div>
              <Text strong style={{ display: "block", marginBottom: 8 }}>
                2. Chọn huấn luyện viên
              </Text>
              <Select
                loading={loadingHlv}
                placeholder="Chọn huấn luyện viên"
                style={{ width: "100%", maxWidth: 480 }}
                value={selectedHlvId}
                onChange={(val) => {
                  setSelectedHlvId(val);
                  setSelectedSlot(null);
                }}
                options={hlvList.map((h) => {
                  const id = h.hlvId ?? h.id;
                  const name = h.hoTen ?? h.tenHlv ?? `HLV #${id}`;
                  return {
                    value: id,
                    label: h.chuyenMon ? `${name} — ${h.chuyenMon}` : name,
                  };
                })}
              />
            </div>

            <Space>
              <Button
                type="primary"
                disabled={!selectedKhoaHocId || !selectedHlvId}
                onClick={() => setCurrentStep(1)}
              >
                Tiếp tục chọn ngày & giờ
              </Button>
            </Space>
          </Space>
        )}

        {currentStep === 1 && (
          <Space direction="vertical" size="large" style={{ width: "100%" }}>
            <div>
              <Text strong style={{ display: "block", marginBottom: 8 }}>
                Chọn ngày tập
              </Text>
              <DatePicker
                value={selectedDate}
                onChange={(d) => {
                  setSelectedDate(d);
                  setSelectedSlot(null);
                }}
                format="YYYY-MM-DD"
                placeholder="Chọn ngày"
              />
            </div>

            <div>
              <Text strong style={{ display: "block", marginBottom: 8 }}>
                Khung giờ rảnh của HLV
              </Text>
              {!dateStr ? (
                <Text type="secondary">
                  Vui lòng chọn ngày để xem khung giờ rảnh
                </Text>
              ) : errorSlots ? (
                <Alert
                  type="error"
                  showIcon
                  message="Không tải được khung giờ rảnh"
                />
              ) : loadingSlots ? (
                <Text type="secondary">Đang tải khung giờ rảnh...</Text>
              ) : slots.length === 0 ? (
                <Empty description="HLV không có khung giờ rảnh trong ngày này" />
              ) : (
                <Space wrap>
                  {slots.map((slot) => {
                    const startLabel = slot.gioBatDau.slice(0, 5);
                    const endLabel = slot.gioKetThuc.slice(0, 5);
                    const active = selectedSlot === startLabel;
                    return (
                      <Button
                        key={startLabel}
                        type={active ? "primary" : "default"}
                        onClick={() => setSelectedSlot(startLabel)}
                      >
                        {startLabel} – {endLabel}
                      </Button>
                    );
                  })}
                </Space>
              )}
            </div>

            <Space>
              <Button onClick={() => setCurrentStep(0)}>Quay lại</Button>
              <Button
                type="primary"
                disabled={!dateStr || !selectedSlot}
                onClick={() => setCurrentStep(2)}
              >
                Tiếp tục xác nhận
              </Button>
            </Space>
          </Space>
        )}

        {currentStep === 2 && (
          <Space direction="vertical" size="large" style={{ width: "100%" }}>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Khóa học 1-on-1">
                <Text strong>{chosenCourse?.tenKhoaHoc}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Huấn luyện viên">
                {chosenHlv?.hoTen ??
                  chosenHlv?.tenHlv ??
                  `HLV #${selectedHlvId}`}
              </Descriptions.Item>
              <Descriptions.Item label="Ngày tập">{dateStr}</Descriptions.Item>
              <Descriptions.Item label="Khung giờ">
                {selectedSlot} (60 phút)
              </Descriptions.Item>
              <Descriptions.Item label="Học phí dự kiến">
                <Text strong style={{ color: "#3F6B5C" }}>
                  {formatVnd(chosenCourse?.giaTien ?? 0)}
                </Text>
              </Descriptions.Item>
            </Descriptions>

            <Space>
              <Button onClick={() => setCurrentStep(1)}>Quay lại</Button>
              <Button
                type="primary"
                loading={bookingMutation.isPending}
                onClick={handleConfirmBooking}
              >
                Xác nhận đặt lịch
              </Button>
            </Space>
          </Space>
        )}

        {currentStep === 3 && bookingResult && (
          <Result
            status="success"
            title={bookingResult.thongDiep || "Đặt lịch 1-on-1 thành công"}
            subTitle={`Mã đặt lịch #${bookingResult.datLichId} • Phòng được gán: ${bookingResult.tenPhong}`}
            extra={[
              bookingResult.trangThaiDangKy === "CHO_THANH_TOAN" && (
                <Button
                  key="pay"
                  type="primary"
                  onClick={() =>
                    navigate(
                      `/hoc-vien/dang-ky/${bookingResult.dangKyId}/thanh-toan`,
                    )
                  }
                >
                  Đi tới thanh toán (giữ chỗ 15 phút)
                </Button>
              ),
              <Button key="schedule" onClick={() => navigate("/hoc-vien/lich")}>
                Xem thời khóa biểu
              </Button>,
              <Button key="again" onClick={resetWizard}>
                Đặt thêm ca khác
              </Button>,
            ].filter(Boolean)}
          >
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="HLV">
                {bookingResult.tenHlv}
              </Descriptions.Item>
              <Descriptions.Item label="Phòng tập">
                <Tag color="#3F6B5C">{bookingResult.tenPhong}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Thời gian">
                {bookingResult.ngayHoc} • {bookingResult.gioBatDau?.slice(0, 5)}{" "}
                – {bookingResult.gioKetThuc?.slice(0, 5)}
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái đăng ký">
                <Tag color="#D89614">{bookingResult.trangThaiDangKy}</Tag>
              </Descriptions.Item>
            </Descriptions>
          </Result>
        )}
      </Card>
    </div>
  );
};

export default StudentDatLich1On1Page;
