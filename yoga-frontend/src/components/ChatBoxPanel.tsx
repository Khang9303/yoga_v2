// import React, { useEffect, useRef, useState } from "react";
// import {
//   Alert,
//   Avatar,
//   Badge,
//   Button,
//   Card,
//   Empty,
//   Input,
//   List,
//   Space,
//   Spin,
//   Tag,
//   Typography,
//   message as antdMessage,
// } from "antd";
// import {
//   LockOutlined,
//   SearchOutlined,
//   SendOutlined,
//   UserOutlined,
// } from "@ant-design/icons";
// import { useAuth } from "../auth/AuthContext";
// import { useChat } from "../hooks/useChat";
// import type { ChatContact } from "../types/chat";

// const { Text } = Typography;

// function formatRoleLabel(role?: string): { text: string; color: string } {
//   switch (role) {
//     case "ROLE_HOC_VIEN":
//       return { text: "Học viên", color: "#3F6B5C" };
//     case "ROLE_HLV":
//       return { text: "HLV", color: "#5B8E7D" };
//     case "ROLE_LE_TAN":
//       return { text: "Lễ tân", color: "#3A7CA5" };
//     default:
//       return { text: role || "Người dùng", color: "default" };
//   }
// }

// export const ChatBoxPanel: React.FC = () => {
//   const { user } = useAuth();
//   const [keyword, setKeyword] = useState("");
//   const [selectedUserId, setSelectedUserId] = useState<number | undefined>(
//     undefined,
//   );
//   const [draft, setDraft] = useState("");
//   const bottomRef = useRef<HTMLDivElement | null>(null);
//   const markedUserIdsRef = useRef<Set<number>>(new Set());

//   const isAdmin = user?.vaiTro === "ROLE_ADMIN";

//   const contactsProbe = useChat(
//     isAdmin ? undefined : user?.id,
//     undefined,
//     keyword,
//   );
//   const resolvedSelectedUserId =
//     selectedUserId ?? contactsProbe.contacts[0]?.nguoiDungId;

//   const {
//     contacts,
//     isLoadingContacts,
//     contactsError,
//     messages,
//     isLoadingMessages,
//     isLoadingOlder,
//     hasMoreHistory,
//     loadOlderMessages,
//     messagesError,
//     sendMessage,
//     isSending,
//     markConversationRead,
//     wsConnected,
//   } = useChat(isAdmin ? undefined : user?.id, resolvedSelectedUserId, keyword);

//   const activeContact: ChatContact | undefined = contacts.find(
//     (c) => c.nguoiDungId === resolvedSelectedUserId,
//   );

//   useEffect(() => {
//     if (!resolvedSelectedUserId || !activeContact) return;
//     if (
//       activeContact.unreadCount > 0 &&
//       !markedUserIdsRef.current.has(resolvedSelectedUserId)
//     ) {
//       markedUserIdsRef.current.add(resolvedSelectedUserId);
//       markConversationRead(resolvedSelectedUserId).catch(() => {
//         markedUserIdsRef.current.delete(resolvedSelectedUserId);
//       });
//     }
//   }, [resolvedSelectedUserId, activeContact, markConversationRead]);

//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages.length, resolvedSelectedUserId]);

//   if (isAdmin) {
//     return (
//       <Alert
//         type="warning"
//         showIcon
//         message="Chức năng nhắn tin nội bộ không áp dụng cho tài khoản Quản trị (Admin)."
//       />
//     );
//   }

//   const canSend = Boolean(resolvedSelectedUserId && activeContact?.coTheGui);

//   const handleSend = async () => {
//     const text = draft.trim();
//     if (!text || !resolvedSelectedUserId) return;
//     if (!activeContact?.coTheGui) {
//       antdMessage.warning(
//         activeContact?.lyDoKhongGui ||
//           "Bạn hiện chưa thể gửi tin nhắn tới người này.",
//       );
//       return;
//     }

//     setDraft("");
//     try {
//       await sendMessage({ nguoiNhanId: resolvedSelectedUserId, noiDung: text });
//     } catch (err: unknown) {
//       const apiMsg =
//         (err as { response?: { data?: { message?: string } } })?.response?.data
//           ?.message || "Gửi tin nhắn thất bại";
//       antdMessage.error(apiMsg);
//     }
//   };

//   if (contactsError) {
//     return (
//       <Alert
//         type="error"
//         message="Không tải được danh sách hội thoại"
//         showIcon
//       />
//     );
//   }

//   const activeRoleBadge = formatRoleLabel(activeContact?.vaiTro);

//   return (
//     <Card
//       title={
//         <Space>
//           <span>Nhắn tin trực tuyến</span>
//           <Badge
//             status={wsConnected ? "success" : "processing"}
//             text={
//               <Text type="secondary" style={{ fontSize: 12 }}>
//                 {wsConnected ? "Kết nối real-time" : "Đang đồng bộ..."}
//               </Text>
//             }
//           />
//         </Space>
//       }
//       style={{ borderRadius: 12, borderColor: "#E4E1D8" }}
//       styles={{ body: { padding: 0 } }}
//     >
//       <div style={{ display: "flex", minHeight: 500 }}>
//         {/* Danh sách người liên hệ / hội thoại */}
//         <div
//           style={{
//             width: 300,
//             borderRight: "1px solid #E4E1D8",
//             backgroundColor: "#F7F5F0",
//             display: "flex",
//             flexDirection: "column",
//           }}
//         >
//           <div style={{ padding: 12, borderBottom: "1px solid #E4E1D8" }}>
//             <Input
//               allowClear
//               prefix={<SearchOutlined style={{ color: "#8C8A84" }} />}
//               placeholder="Tìm tên người liên hệ..."
//               value={keyword}
//               onChange={(e) => setKeyword(e.target.value)}
//             />
//           </div>

//           <div style={{ flex: 1, overflowY: "auto" }}>
//             {isLoadingContacts ? (
//               <div style={{ padding: 24, textAlign: "center" }}>
//                 <Spin />
//               </div>
//             ) : contacts.length === 0 ? (
//               <Empty
//                 description="Chưa có người liên hệ phù hợp"
//                 style={{ padding: 24 }}
//               />
//             ) : (
//               <List
//                 dataSource={contacts}
//                 renderItem={(item) => {
//                   const active = item.nguoiDungId === resolvedSelectedUserId;
//                   const roleTag = formatRoleLabel(item.vaiTro);
//                   return (
//                     <List.Item
//                       onClick={() => {
//                         markedUserIdsRef.current.delete(item.nguoiDungId);
//                         setSelectedUserId(item.nguoiDungId);
//                       }}
//                       style={{
//                         cursor: "pointer",
//                         padding: "12px 14px",
//                         backgroundColor: active ? "#FFFFFF" : "transparent",
//                         borderLeft: active
//                           ? "3px solid #3F6B5C"
//                           : "3px solid transparent",
//                       }}
//                     >
//                       <List.Item.Meta
//                         avatar={
//                           <Avatar
//                             icon={<UserOutlined />}
//                             style={{ backgroundColor: roleTag.color }}
//                           />
//                         }
//                         title={
//                           <Space
//                             style={{
//                               justifyContent: "space-between",
//                               width: "100%",
//                             }}
//                           >
//                             <Text
//                               strong
//                               ellipsis
//                               style={{ color: "#2B3A36", maxWidth: 155 }}
//                             >
//                               {item.hoTen}
//                             </Text>
//                             {item.unreadCount > 0 && (
//                               <Tag color="#D9885B" style={{ margin: 0 }}>
//                                 {item.unreadCount}
//                               </Tag>
//                             )}
//                           </Space>
//                         }
//                         description={
//                           <Space
//                             direction="vertical"
//                             size={2}
//                             style={{ width: "100%" }}
//                           >
//                             <Space size={4}>
//                               <Tag
//                                 color={roleTag.color}
//                                 style={{ fontSize: 11, lineHeight: "16px" }}
//                               >
//                                 {roleTag.text}
//                               </Tag>
//                               {!item.coTheGui && (
//                                 <Tag
//                                   icon={<LockOutlined />}
//                                   color="default"
//                                   style={{ fontSize: 11, lineHeight: "16px" }}
//                                 >
//                                   Chỉ xem
//                                 </Tag>
//                               )}
//                             </Space>
//                             <Text
//                               type="secondary"
//                               ellipsis
//                               style={{ display: "block", fontSize: 12 }}
//                             >
//                               {item.lastMessage ||
//                                 item.nguCanh ||
//                                 "Bắt đầu trao đổi"}
//                             </Text>
//                           </Space>
//                         }
//                       />
//                     </List.Item>
//                   );
//                 }}
//               />
//             )}
//           </div>
//         </div>

//         {/* Khung hội thoại */}
//         <div
//           style={{
//             flex: 1,
//             display: "flex",
//             flexDirection: "column",
//             backgroundColor: "#FFFFFF",
//           }}
//         >
//           <div
//             style={{
//               padding: "12px 16px",
//               borderBottom: "1px solid #E4E1D8",
//               backgroundColor: "#FFFFFF",
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "space-between",
//               gap: 8,
//             }}
//           >
//             {activeContact ? (
//               <Space wrap>
//                 <Text strong style={{ color: "#2B3A36" }}>
//                   {activeContact.hoTen}
//                 </Text>
//                 <Tag color={activeRoleBadge.color}>{activeRoleBadge.text}</Tag>
//                 {activeContact.nguCanh && (
//                   <Text type="secondary" style={{ fontSize: 12 }}>
//                     ({activeContact.nguCanh})
//                   </Text>
//                 )}
//               </Space>
//             ) : (
//               <Text strong style={{ color: "#2B3A36" }}>
//                 Chọn người để trò chuyện
//               </Text>
//             )}
//           </div>

//           {activeContact && !activeContact.coTheGui && (
//             <Alert
//               type="info"
//               banner
//               showIcon
//               message={
//                 activeContact.lyDoKhongGui ||
//                 "Cuộc trò chuyện hiện đang ở chế độ chỉ xem."
//               }
//             />
//           )}

//           <div
//             style={{ flex: 1, padding: 16, overflowY: "auto", maxHeight: 350 }}
//           >
//             {hasMoreHistory && (
//               <div style={{ textAlign: "center", marginBottom: 12 }}>
//                 <Button
//                   size="small"
//                   loading={isLoadingOlder}
//                   onClick={loadOlderMessages}
//                 >
//                   Tải tin nhắn cũ hơn
//                 </Button>
//               </div>
//             )}

//             {messagesError ? (
//               <Alert
//                 type="error"
//                 message="Không tải được lịch sử tin nhắn"
//                 showIcon
//               />
//             ) : isLoadingMessages ? (
//               <div style={{ textAlign: "center", padding: 24 }}>
//                 <Spin />
//               </div>
//             ) : messages.length === 0 ? (
//               <Empty description="Chưa có tin nhắn nào. Hãy bắt đầu trò chuyện!" />
//             ) : (
//               <Space direction="vertical" style={{ width: "100%" }} size={10}>
//                 {messages.map((msg) => {
//                   const isMine = msg.nguoiGuiId === user?.id;
//                   return (
//                     <div
//                       key={msg.tinNhanId}
//                       style={{
//                         display: "flex",
//                         justifyContent: isMine ? "flex-end" : "flex-start",
//                       }}
//                     >
//                       <div
//                         style={{
//                           maxWidth: "72%",
//                           padding: "10px 14px",
//                           borderRadius: 12,
//                           backgroundColor: isMine ? "#3F6B5C" : "#F7F5F0",
//                           color: isMine ? "#FFFFFF" : "#2B3A36",
//                           opacity: msg.pending ? 0.75 : 1,
//                         }}
//                       >
//                         <div>{msg.noiDung}</div>
//                         <div
//                           style={{
//                             fontSize: 11,
//                             marginTop: 4,
//                             opacity: 0.8,
//                             textAlign: "right",
//                           }}
//                         >
//                           {msg.thoiGianGui?.replace("T", " ").slice(0, 16)}
//                           {isMine && (
//                             <span style={{ marginLeft: 6 }}>
//                               {msg.pending
//                                 ? "• Đang gửi"
//                                 : msg.daDoc
//                                   ? "• Đã đọc"
//                                   : "• Đã gửi"}
//                             </span>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })}
//                 <div ref={bottomRef} />
//               </Space>
//             )}
//           </div>

//           <div
//             style={{
//               padding: 12,
//               borderTop: "1px solid #E4E1D8",
//               display: "flex",
//               gap: 8,
//             }}
//           >
//             <Input
//               placeholder={
//                 !resolvedSelectedUserId
//                   ? "Chọn người liên hệ trước..."
//                   : !activeContact?.coTheGui
//                     ? activeContact?.lyDoKhongGui || "Không thể gửi tin nhắn"
//                     : "Nhập nội dung tin nhắn..."
//               }
//               value={draft}
//               disabled={!canSend || isSending}
//               onChange={(e) => setDraft(e.target.value)}
//               onPressEnter={handleSend}
//             />
//             <Button
//               type="primary"
//               icon={<SendOutlined />}
//               loading={isSending}
//               disabled={!canSend || !draft.trim()}
//               onClick={handleSend}
//             >
//               Gửi
//             </Button>
//           </div>
//         </div>
//       </div>
//     </Card>
//   );
// };
