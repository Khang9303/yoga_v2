import React from "react";
import { Avatar, Button, Empty, Space, Tag, Typography } from "antd";
import { ArrowLeftOutlined, UserOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { ConnectionBanner } from "./ConnectionBanner";
import { MessageList } from "./MessageList";
import { Composer } from "./Composer";
import { ReadOnlyNotice } from "./ReadOnlyNotice";
import { formatRoleBadge, getInitials } from "./chatHelpers";
import type { ChatConversation, ChatMessage } from "../../types/chat";

const { Text } = Typography;

interface ChatWindowProps {
  currentUserId?: number;
  currentRole?: string;
  conversation?: ChatConversation;
  messages: ChatMessage[];
  isLoadingMessages: boolean;
  isMessagesError: boolean;
  hasMoreOlder: boolean;
  isLoadingOlder: boolean;
  onLoadOlder: () => Promise<unknown> | void;
  onRetryLoadMessages?: () => void;
  onSendMessage: (text: string) => Promise<void> | void;
  onRetryMessage: (msg: ChatMessage) => void;
  onOpenNewChat: () => void;
  onBackMobile?: () => void;
  isMobile?: boolean;
  connected: boolean;
  reconnecting: boolean;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  currentUserId,
  currentRole,
  conversation,
  messages,
  isLoadingMessages,
  isMessagesError,
  hasMoreOlder,
  isLoadingOlder,
  onLoadOlder,
  onRetryLoadMessages,
  onSendMessage,
  onRetryMessage,
  onOpenNewChat,
  onBackMobile,
  isMobile = false,
  connected,
  reconnecting,
}) => {
  const navigate = useNavigate();

  if (!conversation) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FFFFFF",
          padding: 24,
          minHeight: isMobile ? "72vh" : 520,
        }}
      >
        <Empty description="Chọn một cuộc trò chuyện bên trái hoặc bắt đầu cuộc trò chuyện mới.">
          <Button type="primary" onClick={onOpenNewChat}>
            Cuộc trò chuyện mới
          </Button>
        </Empty>
      </div>
    );
  }

  const roleBadge = formatRoleBadge(conversation.vaiTro);
  const isDeactivated = conversation.trangThaiTaiKhoan === false;
  const isReadOnly = !conversation.coTheGui || isDeactivated;
  const composerDisabled = isReadOnly || reconnecting || !connected;

  const placeholder = (() => {
    if (isDeactivated) return "Tài khoản người này đã ngừng hoạt động";
    if (!conversation.coTheGui) {
      return (
        conversation.lyDoKhongGui || "Cuộc trò chuyện đang ở chế độ chỉ xem"
      );
    }
    if (reconnecting || !connected) return "Đang kết nối lại máy chủ chat...";
    return "Nhập nội dung tin nhắn (Enter để gửi, Shift+Enter xuống dòng)...";
  })();

  const effectiveReadOnlyReason = isDeactivated
    ? "Người này đã ngừng hoạt động, cuộc trò chuyện chỉ ở chế độ xem."
    : conversation.lyDoKhongGui;

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#FFFFFF",
        minWidth: 0,
        height: isMobile ? "calc(100vh - 136px)" : 580,
      }}
    >
      {/* Đầu cửa sổ chat */}
      <div
        style={{
          padding: "12px 16px",
          borderBottom: "1px solid #E4E1D8",
          backgroundColor: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        {isMobile && onBackMobile && (
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            aria-label="Quay lại danh sách hội thoại"
            onClick={onBackMobile}
          />
        )}

        <Avatar
          icon={<UserOutlined />}
          style={{ backgroundColor: roleBadge.color, flexShrink: 0 }}
        >
          {getInitials(conversation.hoTen)}
        </Avatar>

        <div style={{ minWidth: 0, flex: 1 }}>
          <Space wrap size={6}>
            <Text strong style={{ color: "#2B3A36" }}>
              {conversation.hoTen}
              {isDeactivated ? " (đã ngừng hoạt động)" : ""}
            </Text>
            <Tag color={roleBadge.color} style={{ margin: 0 }}>
              {roleBadge.label}
            </Tag>
            {isReadOnly && (
              <Tag color="default" style={{ margin: 0 }}>
                Chỉ xem
              </Tag>
            )}
          </Space>
          {conversation.nguCanh && (
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {conversation.nguCanh}
              </Text>
            </div>
          )}
        </div>
      </div>

      <ConnectionBanner reconnecting={reconnecting} connected={connected} />

      <MessageList
        currentUserId={currentUserId}
        peerId={conversation.nguoiDungId}
        messages={messages}
        isLoading={isLoadingMessages}
        isError={isMessagesError}
        hasMoreOlder={hasMoreOlder}
        isLoadingOlder={isLoadingOlder}
        onLoadOlder={onLoadOlder}
        onRetryLoad={onRetryLoadMessages}
        onRetrySend={onRetryMessage}
        showHealthReminder={
          currentRole === "ROLE_HOC_VIEN" || currentRole === "ROLE_HLV"
        }
        healthProfileLink={
          currentRole === "ROLE_HOC_VIEN" ? "/hoc-vien/ho-so" : undefined
        }
        onOpenHealthProfile={
          currentRole === "ROLE_HOC_VIEN"
            ? () => navigate("/hoc-vien/ho-so")
            : undefined
        }
      />

      {isReadOnly ? (
        <ReadOnlyNotice
          reason={effectiveReadOnlyReason}
          showPaymentAction={
            currentRole === "ROLE_HOC_VIEN" &&
            !isDeactivated &&
            Boolean(
              effectiveReadOnlyReason &&
              effectiveReadOnlyReason.toLowerCase().includes("thanh toán"),
            )
          }
        />
      ) : (
        <Composer
          disabled={composerDisabled}
          placeholder={placeholder}
          autoFocusKey={conversation.nguoiDungId}
          onSend={onSendMessage}
        />
      )}
    </div>
  );
};
