import React from "react";
import { Avatar, Badge, List, Space, Tag, Typography } from "antd";
import { LockOutlined } from "@ant-design/icons";
import {
  formatRelativeTime,
  formatRoleBadge,
  getInitials,
} from "./chatHelpers";
import type { ChatConversation } from "../../types/chat";

const { Text } = Typography;

interface ConversationItemProps {
  conversation: ChatConversation;
  selected: boolean;
  onSelect: (peerId: number) => void;
}

export const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  selected,
  onSelect,
}) => {
  const roleBadge = formatRoleBadge(conversation.vaiTro);
  const isDeactivated = conversation.trangThaiTaiKhoan === false;
  const isReadOnly = !conversation.coTheGui || isDeactivated;

  return (
    <List.Item
      onClick={() => onSelect(conversation.nguoiDungId)}
      style={{
        cursor: "pointer",
        padding: "12px 14px",
        backgroundColor: selected ? "#FFFFFF" : "transparent",
        borderLeft: selected ? "3px solid #3F6B5C" : "3px solid transparent",
        borderBottom: "1px solid #ECE9E0",
      }}
    >
      <div style={{ display: "flex", gap: 10, width: "100%", minWidth: 0 }}>
        <Avatar
          style={{
            backgroundColor: roleBadge.color,
            flexShrink: 0,
            fontWeight: 600,
          }}
        >
          {getInitials(conversation.hoTen)}
        </Avatar>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 6,
            }}
          >
            <Text strong ellipsis style={{ color: "#2B3A36", fontSize: 14 }}>
              {conversation.hoTen}
              {isDeactivated ? " (đã ngừng hoạt động)" : ""}
            </Text>
            <Text type="secondary" style={{ fontSize: 11, flexShrink: 0 }}>
              {formatRelativeTime(conversation.lastMessageTime)}
            </Text>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 6,
              marginTop: 4,
            }}
          >
            <Space size={4} wrap>
              <Tag
                color={roleBadge.color}
                style={{ fontSize: 11, lineHeight: "16px", margin: 0 }}
              >
                {roleBadge.label}
              </Tag>
              {isReadOnly && (
                <Tag
                  icon={<LockOutlined />}
                  color="default"
                  style={{ fontSize: 11, lineHeight: "16px", margin: 0 }}
                >
                  Chỉ xem
                </Tag>
              )}
            </Space>

            {conversation.unreadCount > 0 && (
              <Badge
                count={conversation.unreadCount}
                style={{ backgroundColor: "#D9885B", color: "#2B3A36" }}
              />
            )}
          </div>

          <Text
            type="secondary"
            ellipsis
            style={{
              display: "block",
              marginTop: 5,
              fontSize: 12,
              fontWeight: conversation.unreadCount > 0 ? 600 : 400,
              color: conversation.unreadCount > 0 ? "#2B3A36" : "#5E6E69",
            }}
          >
            {conversation.lastMessage ||
              conversation.nguCanh ||
              "Chưa có tin nhắn"}
          </Text>
        </div>
      </div>
    </List.Item>
  );
};
