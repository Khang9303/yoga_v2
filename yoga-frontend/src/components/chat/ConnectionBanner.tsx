import React from "react";
import { Alert } from "antd";
import { SyncOutlined } from "@ant-design/icons";

interface ConnectionBannerProps {
  reconnecting: boolean;
  connected: boolean;
}

export const ConnectionBanner: React.FC<ConnectionBannerProps> = ({
  reconnecting,
  connected,
}) => {
  if (!reconnecting || connected) return null;

  return (
    <Alert
      banner
      type="warning"
      icon={<SyncOutlined spin />}
      message="Đang kết nối lại…"
      style={{
        backgroundColor: "#FFF8EB",
        borderBottom: "1px solid #E4E1D8",
        color: "#2B3A36",
      }}
    />
  );
};
