import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Avatar,
  Button,
  Card,
  Empty,
  Input,
  List,
  Space,
  Spin,
  Tag,
  Typography,
} from "antd";
import { SendOutlined, UserOutlined } from "@ant-design/icons";
import { useAuth } from "../auth/AuthContext";
import { useChat } from "../hooks/useChat";

const { Text } = Typography;

export const ChatBoxPanel: React.FC = () => {
  const { user } = useAuth();
  const [selectedUserId, setSelectedUserId] = useState<number | undefined>(
    undefined,
  );
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const contactsProbe = useChat(user?.id, undefined);
  const resolvedSelectedUserId =
    selectedUserId ?? contactsProbe.contacts[0]?.nguoiDungId;

  const {
    contacts,
    isLoadingContacts,
    contactsError,
    messages,
    isLoadingMessages,
    messagesError,
    sendMessage,
    isSending,
  } = useChat(user?.id, resolvedSelectedUserId);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, resolvedSelectedUserId]);

  const handleSend = async () => {
    const text = draft.trim();
    if (!text || !resolvedSelectedUserId) return;
    setDraft("");
    await sendMessage({ nguoiNhanId: resolvedSelectedUserId, noiDung: text });
  };

  if (contactsError) {
    return (
      <Alert
        type="error"
        message="Không tải được danh sách hội thoại"
        showIcon
      />
    );
  }

  const activeContact = contacts.find(
    (c) => c.nguoiDungId === resolvedSelectedUserId,
  );

  return (
    <Card
      title="Nhắn tin trực tuyến"
      style={{ borderRadius: 12, borderColor: "#E4E1D8" }}
      styles={{ body: { padding: 0 } }}
    >
      <div style={{ display: "flex", minHeight: 480 }}>
        {/* Danh sách người dùng */}
        <div
          style={{
            width: 280,
            borderRight: "1px solid #E4E1D8",
            backgroundColor: "#F7F5F0",
            overflowY: "auto",
          }}
        >
          {isLoadingContacts ? (
            <div style={{ padding: 24, textAlign: "center" }}>
              <Spin />
            </div>
          ) : contacts.length === 0 ? (
            <Empty
              description="Chưa có người liên hệ"
              style={{ padding: 24 }}
            />
          ) : (
            <List
              dataSource={contacts}
              renderItem={(item) => {
                const active = item.nguoiDungId === resolvedSelectedUserId;
                return (
                  <List.Item
                    onClick={() => setSelectedUserId(item.nguoiDungId)}
                    style={{
                      cursor: "pointer",
                      padding: "12px 14px",
                      backgroundColor: active ? "#FFFFFF" : "transparent",
                      borderLeft: active
                        ? "3px solid #3F6B5C"
                        : "3px solid transparent",
                    }}
                  >
                    <List.Item.Meta
                      avatar={
                        <Avatar
                          icon={<UserOutlined />}
                          style={{ backgroundColor: "#5B8E7D" }}
                        />
                      }
                      title={
                        <Space
                          style={{
                            justifyContent: "space-between",
                            width: "100%",
                          }}
                        >
                          <Text strong style={{ color: "#2B3A36" }}>
                            {item.hoTen}
                          </Text>
                          {item.unreadCount > 0 && (
                            <Tag color="#D9885B">{item.unreadCount}</Tag>
                          )}
                        </Space>
                      }
                      description={
                        <Text
                          type="secondary"
                          ellipsis
                          style={{ display: "block", fontSize: 12 }}
                        >
                          {item.lastMessage || item.vaiTro}
                        </Text>
                      }
                    />
                  </List.Item>
                );
              }}
            />
          )}
        </div>

        {/* Khung hội thoại */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#FFFFFF",
          }}
        >
          <div
            style={{
              padding: "12px 16px",
              borderBottom: "1px solid #E4E1D8",
              backgroundColor: "#FFFFFF",
            }}
          >
            <Text strong style={{ color: "#2B3A36" }}>
              {activeContact ? activeContact.hoTen : "Chọn người để trò chuyện"}
            </Text>
          </div>

          <div
            style={{ flex: 1, padding: 16, overflowY: "auto", maxHeight: 360 }}
          >
            {messagesError ? (
              <Alert
                type="error"
                message="Không tải được lịch sử tin nhắn"
                showIcon
              />
            ) : isLoadingMessages ? (
              <div style={{ textAlign: "center", padding: 24 }}>
                <Spin />
              </div>
            ) : messages.length === 0 ? (
              <Empty description="Chưa có tin nhắn nào. Hãy bắt đầu trò chuyện!" />
            ) : (
              <Space direction="vertical" style={{ width: "100%" }} size={10}>
                {messages.map((msg) => {
                  const isMine = msg.nguoiGuiId === user?.id;
                  return (
                    <div
                      key={msg.tinNhanId}
                      style={{
                        display: "flex",
                        justifyContent: isMine ? "flex-end" : "flex-start",
                      }}
                    >
                      <div
                        style={{
                          maxWidth: "72%",
                          padding: "10px 14px",
                          borderRadius: 12,
                          backgroundColor: isMine ? "#3F6B5C" : "#F7F5F0",
                          color: isMine ? "#FFFFFF" : "#2B3A36",
                        }}
                      >
                        <div>{msg.noiDung}</div>
                        <div
                          style={{
                            fontSize: 11,
                            marginTop: 4,
                            opacity: 0.75,
                            textAlign: "right",
                          }}
                        >
                          {msg.thoiGianGui?.replace("T", " ").slice(0, 16)}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </Space>
            )}
          </div>

          <div
            style={{
              padding: 12,
              borderTop: "1px solid #E4E1D8",
              display: "flex",
              gap: 8,
            }}
          >
            <Input
              placeholder="Nhập nội dung tin nhắn..."
              value={draft}
              disabled={!resolvedSelectedUserId || isSending}
              onChange={(e) => setDraft(e.target.value)}
              onPressEnter={handleSend}
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              loading={isSending}
              disabled={!resolvedSelectedUserId || !draft.trim()}
              onClick={handleSend}
            >
              Gửi
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
