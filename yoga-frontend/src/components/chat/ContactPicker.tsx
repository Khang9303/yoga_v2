import React, { useState } from "react";
import {
  Alert,
  Avatar,
  Button,
  Drawer,
  Empty,
  Input,
  List,
  Modal,
  Skeleton,
  Space,
  Tag,
  Typography,
} from "antd";
import { LockOutlined, SearchOutlined, UserOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { chatApi } from "../../api/chatApi";
import { formatRoleBadge, getInitials } from "./chatHelpers";
import type { ChatContact } from "../../types/chat";

const { Text } = Typography;

interface ContactPickerProps {
  open: boolean;
  isMobile: boolean;
  currentRole?: string;
  onClose: () => void;
  onSelectContact: (contact: ChatContact) => void;
}

export const ContactPicker: React.FC<ContactPickerProps> = ({
  open,
  isMobile,
  currentRole,
  onClose,
  onSelectContact,
}) => {
  const [keyword, setKeyword] = useState("");

  const contactsQuery = useQuery({
    queryKey: ["chat", "contacts", keyword],
    queryFn: () => chatApi.lienHe(keyword),
    enabled: open,
  });

  const list = contactsQuery.data ?? [];
  const groups = (() => {
    if (currentRole === "ROLE_HOC_VIEN") {
      const trainers = list.filter((c) => c.vaiTro === "ROLE_HLV");
      const receptionists = list.filter((c) => c.vaiTro === "ROLE_LE_TAN");
      return [
        { title: "Huấn luyện viên của bạn", items: trainers },
        { title: "Lễ tân", items: receptionists },
      ].filter((g) => g.items.length > 0);
    }

    if (currentRole === "ROLE_HLV") {
      const students = list.filter((c) => c.vaiTro === "ROLE_HOC_VIEN");
      const receptionists = list.filter((c) => c.vaiTro === "ROLE_LE_TAN");
      return [
        { title: "Học viên của tôi", items: students },
        { title: "Lễ tân", items: receptionists },
      ].filter((g) => g.items.length > 0);
    }

    if (currentRole === "ROLE_LE_TAN") {
      const students = list.filter((c) => c.vaiTro === "ROLE_HOC_VIEN");
      const trainers = list.filter((c) => c.vaiTro === "ROLE_HLV");
      return [
        { title: "Học viên", items: students },
        { title: "Huấn luyện viên", items: trainers },
      ].filter((g) => g.items.length > 0);
    }

    return list.length > 0 ? [{ title: "Danh sách liên hệ", items: list }] : [];
  })();

  const content = (
    <Space direction="vertical" size={12} style={{ width: "100%" }}>
      <Input
        allowClear
        prefix={<SearchOutlined style={{ color: "#5E6E69" }} />}
        placeholder={
          currentRole === "ROLE_LE_TAN" || currentRole === "ROLE_HLV"
            ? "Tìm học viên hoặc người liên hệ theo tên..."
            : "Tìm tên người liên hệ..."
        }
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
      />

      {currentRole === "ROLE_HOC_VIEN" && (
        <Alert
          type="info"
          showIcon
          message="Bạn cần thanh toán lịch học để nhắn tin với HLV."
        />
      )}

      {contactsQuery.isError ? (
        <Alert
          type="error"
          showIcon
          message="Không tải được danh sách liên hệ"
          action={
            <Button size="small" onClick={() => void contactsQuery.refetch()}>
              Thử lại
            </Button>
          }
        />
      ) : contactsQuery.isLoading ? (
        <Skeleton active avatar paragraph={{ rows: 3 }} />
      ) : groups.length === 0 ? (
        <Empty description="Không tìm thấy người liên hệ phù hợp" />
      ) : (
        <div style={{ maxHeight: isMobile ? "62vh" : 400, overflowY: "auto" }}>
          {groups.map((group) => (
            <div key={group.title} style={{ marginBottom: 14 }}>
              <Text
                strong
                style={{
                  display: "block",
                  fontSize: 12,
                  color: "#5E6E69",
                  marginBottom: 6,
                  textTransform: "uppercase",
                  letterSpacing: 0.4,
                }}
              >
                {group.title}
              </Text>
              <List
                bordered
                dataSource={group.items}
                style={{ backgroundColor: "#FFFFFF" }}
                renderItem={(item) => {
                  const roleBadge = formatRoleBadge(item.vaiTro);
                  return (
                    <List.Item
                      key={item.nguoiDungId}
                      onClick={() => {
                        onSelectContact(item);
                        onClose();
                      }}
                      style={{ cursor: "pointer", padding: "10px 12px" }}
                    >
                      <List.Item.Meta
                        avatar={
                          <Avatar
                            icon={<UserOutlined />}
                            style={{ backgroundColor: roleBadge.color }}
                          >
                            {getInitials(item.hoTen)}
                          </Avatar>
                        }
                        title={
                          <Space size={6} wrap>
                            <Text strong style={{ color: "#2B3A36" }}>
                              {item.hoTen}
                            </Text>
                            <Tag color={roleBadge.color} style={{ margin: 0 }}>
                              {roleBadge.label}
                            </Tag>
                            {!item.coTheGui && (
                              <Tag
                                icon={<LockOutlined />}
                                color="default"
                                style={{ margin: 0 }}
                              >
                                Chỉ xem
                              </Tag>
                            )}
                          </Space>
                        }
                        description={
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {item.nguCanh ||
                              item.lyDoKhongGui ||
                              "Nhấn để mở cuộc trò chuyện"}
                          </Text>
                        }
                      />
                    </List.Item>
                  );
                }}
              />
            </div>
          ))}
        </div>
      )}
    </Space>
  );

  if (isMobile) {
    return (
      <Drawer
        title="Cuộc trò chuyện mới"
        placement="bottom"
        height="82%"
        open={open}
        onClose={onClose}
        destroyOnHidden
      >
        {content}
      </Drawer>
    );
  }

  return (
    <Modal
      title="Cuộc trò chuyện mới"
      open={open}
      onCancel={onClose}
      footer={null}
      width={520}
      destroyOnHidden
    >
      {content}
    </Modal>
  );
};
