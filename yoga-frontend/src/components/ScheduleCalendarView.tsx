import React, { useMemo } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import type {
  DatesSetArg,
  EventClickArg,
  EventInput,
} from "@fullcalendar/core";
import { Space, Typography } from "antd";
import type { LichBuoiHocItem } from "../types/adminLich";

const { Text } = Typography;

interface ScheduleCalendarViewProps {
  sessions: LichBuoiHocItem[];
  onSelectSession: (session: LichBuoiHocItem) => void;
  onDateRangeChange?: (tuNgay: string, denNgay: string) => void;
}

const formatHhMm = (raw: string): string => (raw ? raw.slice(0, 5) : "00:00");

const resolveEventColors = (item: LichBuoiHocItem) => {
  if (item.trangThai === "HUY") {
    return {
      backgroundColor: "#8A8F98",
      borderColor: "#8A8F98",
      textColor: "#FFFFFF",
      classNames: ["session-cancelled"],
    };
  }
  if (item.loaiLich === "1ON1") {
    return {
      backgroundColor: "#D9885B",
      borderColor: "#D9885B",
      textColor: "#2B3A36",
      classNames: ["session-1on1"],
    };
  }
  return {
    backgroundColor: "#5B8E7D",
    borderColor: "#5B8E7D",
    textColor: "#FFFFFF",
    classNames: ["session-group"],
  };
};

const LEGEND_ITEMS = [
  { label: "Lớp nhóm", color: "#5B8E7D", lineThrough: false },
  { label: "Ca 1-on-1", color: "#D9885B", lineThrough: false },
  { label: "Đã hủy", color: "#8A8F98", lineThrough: true },
];

export const ScheduleCalendarView: React.FC<ScheduleCalendarViewProps> = ({
  sessions,
  onSelectSession,
  onDateRangeChange,
}) => {
  const events: EventInput[] = useMemo(() => {
    return sessions.map((s) => {
      const startTime = formatHhMm(s.gioBatDau);
      const endTime = formatHhMm(s.gioKetThuc);
      const colors = resolveEventColors(s);
      const loaiLabel = s.loaiLich === "1ON1" ? "1-on-1" : "Nhóm";

      return {
        id: String(s.buoiHocId),
        title: `[${loaiLabel}] ${s.tenBuoiHoc}`,
        start: `${s.ngayHoc}T${startTime}:00`,
        end: `${s.ngayHoc}T${endTime}:00`,
        backgroundColor: colors.backgroundColor,
        borderColor: colors.borderColor,
        textColor: colors.textColor,
        classNames: colors.classNames,
        extendedProps: { session: s },
      };
    });
  }, [sessions]);

  const handleEventClick = (arg: EventClickArg) => {
    const raw = arg.event.extendedProps?.session as LichBuoiHocItem | undefined;
    if (raw) {
      onSelectSession(raw);
    }
  };

  const handleDatesSet = (arg: DatesSetArg) => {
    if (!onDateRangeChange) return;
    const tuNgay = arg.startStr.slice(0, 10);
    const denNgay = arg.endStr.slice(0, 10);
    onDateRangeChange(tuNgay, denNgay);
  };

  return (
    <div>
      <style>{`
        .session-cancelled .fc-event-title {
          text-decoration: line-through;
        }
        .schedule-legend-bar {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
          padding: 10px 14px;
          margin-bottom: 14px;
          background: #F7F5F0;
          border: 1px solid #E4E1D8;
          border-radius: 10px;
        }
        .schedule-legend-item {
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .schedule-legend-swatch {
          width: 14px;
          height: 14px;
          border-radius: 4px;
          display: inline-block;
          flex-shrink: 0;
        }
      `}</style>

      <div className="schedule-legend-bar">
        <Text strong style={{ color: "#2B3A36", fontSize: 13 }}>
          Chú thích màu:
        </Text>
        <Space wrap size={[16, 8]}>
          {LEGEND_ITEMS.map((item) => (
            <span key={item.label} className="schedule-legend-item">
              <span
                className="schedule-legend-swatch"
                style={{ backgroundColor: item.color }}
              />
              <Text
                style={{
                  color: "#2B3A36",
                  fontSize: 13,
                  textDecoration: item.lineThrough ? "line-through" : "none",
                }}
              >
                {item.label}
              </Text>
            </span>
          ))}
        </Space>
      </div>

      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="timeGridWeek"
        locale="vi"
        firstDay={1}
        slotMinTime="06:00:00"
        slotMaxTime="22:00:00"
        allDaySlot={false}
        height="auto"
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,timeGridWeek,timeGridDay",
        }}
        buttonText={{
          today: "Hôm nay",
          month: "Tháng",
          week: "Tuần",
          day: "Ngày",
        }}
        events={events}
        eventClick={handleEventClick}
        datesSet={handleDatesSet}
      />
    </div>
  );
};