import React, { useState } from "react";
import {
  Alert,
  Button,
  Empty,
  Input,
  Segmented,
  Skeleton,
  Typography,
} from "antd";
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { ConversationItem } from "./ConversationItem";
import type { ChatConversation } from "../../types/chat";

const { Text } = Typography;

interface ConversationListProps {
  currentRole?: string;
  conversations: ChatConversation[];
  selectedPeerId?: number;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onSelectPeer: (peerId: number) => void;
  onOpenNewChat: () => void;
}

export const ConversationList: React.FC<ConversationListProps> = ({
  currentRole,
  conversations,
  selectedPeerId,
  isLoading,
  isError,
  onRetry,
  onSelectPeer,
  onOpenNewChat,
}) => {
  const [searchText, setSearchText] = useState("");
  const [filterMode, setFilterMode] = useState<"ALL" | "UNREAD">("ALL");

  const kw = searchText.trim().toLowerCase();
  const filteredConversations = conversations
    .filter((c) => {
      if (filterMode === "UNREAD" && c.unreadCount <= 0) return false;
      if (!kw) return true;
      return (c.hoTen || "").toLowerCase().includes(kw);
    })
    .sort((a, b) => {
      const tA = a.lastMessageTime ? new Date(a.lastMessageTime).getTime() : 0;
      const tB = b.lastMessageTime ? new Date(b.lastMessageTime).getTime() : 0;
      return tB - tA;
    });

  const emptyHint =
    currentRole === "ROLE_HOC_VIEN"
      ? "Thanh toán lịch học để nhắn tin với HLV, hoặc nhắn lễ tân bất cứ lúc nào."
      : "Chưa có hội thoại nào. Bấm bắt đầu để tìm người liên hệ.";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        backgroundColor: "#F7F5F0",
      }}
    >
      <div
        style={{
          padding: 12,
          borderBottom: "1px solid #E4E1D8",
          backgroundColor: "#FFFFFF",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <Text strong style={{ color: "#2B3A36", fontSize: 15 }}>
            Hội thoại
          </Text>
          <Button
            type="primary"
            size="small"
            icon={<PlusOutlined />}
            onClick={onOpenNewChat}
          >
            Trò chuyện mới
          </Button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Input
            allowClear
            prefix={<SearchOutlined style={{ color: "#5E6E69" }} />}
            placeholder="Tìm theo tên..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <Segmented
            block
            size="small"
            value={filterMode}
            onChange={(val) => setFilterMode(val as "ALL" | "UNREAD")}
            options={[
              { label: "Tất cả", value: "ALL" },
              { label: "Chưa đọc", value: "UNREAD" },
            ]}
          />
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto" }}>
        {isError ? (
          <div style={{ padding: 12 }}>
            <Alert
              type="error"
              showIcon
              message="Không tải được danh sách hội thoại"
              action={
                <Button size="small" onClick={() => void onRetry()}>
                  Thử lại
                </Button>
              }
            />
          </div>
        ) : isLoading ? (
          <div style={{ padding: 14 }}>
            <Skeleton active avatar paragraph={{ rows: 2 }} />
            <Skeleton active avatar paragraph={{ rows: 2 }} />
          </div>
        ) : filteredConversations.length === 0 ? (
          <div style={{ padding: 24 }}>
            <Empty description={<Text type="secondary">{emptyHint}</Text>}>
              <Button type="primary" size="small" onClick={onOpenNewChat}>
                Bắt đầu trò chuyện
              </Button>
            </Empty>
          </div>
        ) : (
          <div>
            {filteredConversations.map((item) => (
              <ConversationItem
                key={item.nguoiDungId}
                conversation={item}
                selected={item.nguoiDungId === selectedPeerId}
                onSelect={onSelectPeer}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
