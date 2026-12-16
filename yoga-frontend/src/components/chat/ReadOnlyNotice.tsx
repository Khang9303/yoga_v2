import React from "react";
import { Alert, Button } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

interface ReadOnlyNoticeProps {
  reason?: string | null;
  showPaymentAction?: boolean;
}

export const ReadOnlyNotice: React.FC<ReadOnlyNoticeProps> = ({
  reason,
  showPaymentAction = false,
}) => {
  const navigate = useNavigate();
  const text =
    reason ||
    "Cuộc trò chuyện hiện ở chế độ chỉ xem. Bạn vẫn có thể đọc lại lịch sử tin nhắn.";
  const isUnpaidHint =
    showPaymentAction || text.toLowerCase().includes("thanh toán");

  return (
    <div
      style={{
        padding: "10px 14px",
        borderTop: "1px solid #E4E1D8",
        backgroundColor: "#F7F5F0",
      }}
    >
      <Alert
        type="info"
        showIcon
        icon={<LockOutlined />}
        message={text}
        action={
          isUnpaidHint ? (
            <Button
              size="small"
              type="primary"
              onClick={() => navigate("/hoc-vien/goi-cua-toi")}
            >
              Tới trang thanh toán
            </Button>
          ) : undefined
        }
      />
    </div>
  );
};
