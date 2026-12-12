import React from "react";
import { Card, Typography } from "antd";
import { ArrowDownOutlined, ArrowUpOutlined } from "@ant-design/icons";

const { Text } = Typography;

interface KpiCardProps {
  title: string;
  value: React.ReactNode;
  growthPercent?: number | null;
  compareLabel?: string;
  subText?: React.ReactNode;
  accentColor?: string;
  onClick?: () => void;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  growthPercent,
  compareLabel = "so với kỳ trước",
  subText,
  accentColor = "#3F6B5C",
  onClick,
}) => {
  const hasGrowth =
    typeof growthPercent === "number" && !Number.isNaN(growthPercent);
  const isPositive = (growthPercent ?? 0) >= 0;

  return (
    <Card
      hoverable={Boolean(onClick)}
      onClick={onClick}
      style={{
        height: "100%",
        borderColor: "#E4E1D8",
        borderRadius: 10,
        background: "#FFFFFF",
        cursor: onClick ? "pointer" : "default",
      }}
    >
      <Text
        style={{
          color: "#5E6E69",
          fontSize: 13,
          display: "block",
          marginBottom: 6,
        }}
      >
        {title}
      </Text>

      <div
        style={{
          color: accentColor,
          fontSize: 22,
          fontWeight: 700,
          lineHeight: 1.25,
          marginBottom: 8,
          wordBreak: "break-word",
        }}
      >
        {value}
      </div>

      {hasGrowth ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            fontSize: 12,
            marginBottom: 4,
            color: isPositive ? "#3F8F5B" : "#C8453B",
            fontWeight: 600,
          }}
        >
          {isPositive ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
          <span>
            {isPositive ? `+${growthPercent}%` : `${growthPercent}%`}{" "}
            <Text style={{ color: "#5E6E69", fontWeight: 400, fontSize: 12 }}>
              {compareLabel}
            </Text>
          </span>
        </div>
      ) : (
        <div style={{ fontSize: 12, color: "#5E6E69", marginBottom: 4 }}>
          {compareLabel}
        </div>
      )}

      {subText && (
        <Text style={{ color: "#5E6E69", fontSize: 12, display: "block" }}>
          {subText}
        </Text>
      )}
    </Card>
  );
};
