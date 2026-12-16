export type ChatRole =
  | "ROLE_HOC_VIEN"
  | "ROLE_HLV"
  | "ROLE_LE_TAN"
  | "ROLE_ADMIN"
  | string;

export interface ChatContact {
  nguoiDungId: number;
  hoTen: string;
  vaiTro: ChatRole;
  trangThaiTaiKhoan?: boolean;
  coTheGui: boolean;
  lyDoKhongGui?: string | null;
  nguCanh?: string | null;
  lastMessage?: string | null;
  lastMessageTime?: string | null;
  unreadCount?: number;
}

export interface ChatConversation extends ChatContact {
  lastMessage: string | null;
  lastMessageTime: string | null;
  unreadCount: number;
}

export type MessageSendStatus = "SENDING" | "SENT" | "READ" | "ERROR";

export interface ChatMessage {
  tinNhanId: number;
  clientId?: string | null;
  nguoiGuiId: number;
  tenNguoiGui: string;
  nguoiNhanId: number;
  tenNguoiNhan: string;
  noiDung: string;
  thoiGianGui: string;
  daDoc: boolean;
  sendStatus?: MessageSendStatus;
  errorMessage?: string;
}

export interface ChatMessagesPage {
  content: ChatMessage[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  first?: boolean;
}
