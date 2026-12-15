export type ChatContact = {
  nguoiDungId: number;
  hoTen: string;
  vaiTro: string;
  lastMessage: string | null;
  lastMessageTime: string | null;
  unreadCount: number;
};

export type ChatMessage = {
  tinNhanId: number;
  nguoiGuiId: number;
  tenNguoiGui: string;
  nguoiNhanId: number;
  tenNguoiNhan: string;
  noiDung: string;
  thoiGianGui: string;
  daDoc: boolean;
};
