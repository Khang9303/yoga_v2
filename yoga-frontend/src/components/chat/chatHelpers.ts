import dayjs from "dayjs";
import "dayjs/locale/vi";
import relativeTime from "dayjs/plugin/relativeTime";
import calendar from "dayjs/plugin/calendar";
import type { ChatMessage } from "../../types/chat";

dayjs.extend(relativeTime);
dayjs.extend(calendar);
dayjs.locale("vi");

export function formatRoleBadge(vaiTro?: string): {
  label: string;
  color: string;
} {
  switch (vaiTro) {
    case "ROLE_HOC_VIEN":
      return { label: "Học viên", color: "#3F6B5C" };
    case "ROLE_HLV":
      return { label: "HLV", color: "#5B8E7D" };
    case "ROLE_LE_TAN":
      return { label: "Lễ tân", color: "#3A7CA5" };
    default:
      return { label: "Người dùng", color: "#8A8F98" };
  }
}

export function getInitials(name?: string): string {
  if (!name || !name.trim()) return "?";
  const parts = name.trim().split(/\s+/);
  return parts[parts.length - 1].charAt(0).toUpperCase();
}

export function formatRelativeTime(isoString?: string | null): string {
  if (!isoString) return "";
  const d = dayjs(isoString);
  if (!d.isValid()) return "";
  return d.fromNow();
}

export function formatClockTime(isoString?: string | null): string {
  if (!isoString) return "";
  const d = dayjs(isoString);
  if (!d.isValid()) return "";
  return d.format("HH:mm");
}

export function formatDateDivider(isoString: string): string {
  const d = dayjs(isoString);
  if (!d.isValid()) return "";
  const today = dayjs().startOf("day");
  const yesterday = today.subtract(1, "day");
  const targetDay = d.startOf("day");

  if (targetDay.isSame(today)) return "Hôm nay";
  if (targetDay.isSame(yesterday)) return "Hôm qua";
  return d.format("DD/MM/YYYY");
}

export interface RenderedMessageMeta {
  message: ChatMessage;
  showDateDivider: boolean;
  dateLabel: string;
  isGroupStart: boolean;
  isGroupEnd: boolean;
}

export function buildMessageMetaList(
  messages: ChatMessage[],
): RenderedMessageMeta[] {
  return messages.map((msg, idx) => {
    const prev = idx > 0 ? messages[idx - 1] : undefined;
    const next = idx < messages.length - 1 ? messages[idx + 1] : undefined;

    const currentDay = dayjs(msg.thoiGianGui).format("YYYY-MM-DD");
    const prevDay = prev ? dayjs(prev.thoiGianGui).format("YYYY-MM-DD") : null;
    const nextDay = next ? dayjs(next.thoiGianGui).format("YYYY-MM-DD") : null;

    const showDateDivider = idx === 0 || currentDay !== prevDay;
    const isGroupStart =
      showDateDivider || !prev || prev.nguoiGuiId !== msg.nguoiGuiId;
    const isGroupEnd =
      !next || nextDay !== currentDay || next.nguoiGuiId !== msg.nguoiGuiId;

    return {
      message: msg,
      showDateDivider,
      dateLabel: formatDateDivider(msg.thoiGianGui),
      isGroupStart,
      isGroupEnd,
    };
  });
}
