import React from "react";
import { Button, Space, Typography } from "antd";
import { ExclamationCircleOutlined, ReloadOutlined } from "@ant-design/icons";
import { formatClockTime } from "./chatHelpers";
import type { ChatMessage } from "../../types/chat";

const { Text } = Typography;

interface MessageBubbleProps {
  message: ChatMessage;
  isMine: boolean;
  isGroupEnd: boolean;
  onRetry: (msg: ChatMessage) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isMine,
  isGroupEnd,
  onRetry,
}) => {
  const isError = message.sendStatus === "ERROR";
  const isSending = message.sendStatus === "SENDING";

  const statusText = (() => {
    if (!isMine) return null;
    if (isError) return "Gửi lỗi";
    if (isSending) return "Đang gửi";
    if (message.daDoc || message.sendStatus === "READ") return "Đã đọc";
    return "Đã gửi";
  })();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: isMine ? "flex-end" : "flex-start",
        marginBottom: isGroupEnd ? 8 : 2,
      }}
    >
      <div
        style={{
          maxWidth: "74%",
          padding: "9px 13px",
          borderRadius: 12,
          backgroundColor: isMine ? "#3F6B5C" : "#FFFFFF",
          color: isMine ? "#FFFFFF" : "#2B3A36",
          border: isError
            ? "1.5px solid #C8453B"
            : isMine
              ? "none"
              : "1px solid #E4E1D8",
          opacity: isSending ? 0.8 : 1,
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        <div>{message.noiDung}</div>
        {isGroupEnd && (
          <div
            style={{
              marginTop: 4,
              fontSize: 11,
              color: isMine ? "rgba(255,255,255,0.82)" : "#5E6E69",
              textAlign: "right",
            }}
          >
            {formatClockTime(message.thoiGianGui)}
            {statusText ? ` · ${statusText}` : ""}
          </div>
        )}
      </div>

      {isError && (
        <Space size={6} style={{ marginTop: 4 }}>
          <ExclamationCircleOutlined style={{ color: "#C8453B" }} />
          <Text style={{ fontSize: 12, color: "#C8453B" }}>
            {message.errorMessage || "Bạn chưa thể nhắn tin cho người này"}
          </Text>
          <Button
            size="small"
            type="link"
            icon={<ReloadOutlined />}
            onClick={() => onRetry(message)}
            style={{ padding: 0, height: "auto", color: "#C8453B" }}
          >
            Gửi lại
          </Button>
        </Space>
      )}
    </div>
  );
};
