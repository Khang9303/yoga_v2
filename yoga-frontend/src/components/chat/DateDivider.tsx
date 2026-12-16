import React from "react";
import { Typography } from "antd";

const { Text } = Typography;

interface DateDividerProps {
  label: string;
}

export const DateDivider: React.FC<DateDividerProps> = ({ label }) => {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "14px 0 8px",
      }}
    >
      <Text
        style={{
          fontSize: 12,
          color: "#5E6E69",
          backgroundColor: "#FFFFFF",
          border: "1px solid #E4E1D8",
          padding: "2px 10px",
          borderRadius: 999,
        }}
      >
        {label}
      </Text>
    </div>
  );
};
