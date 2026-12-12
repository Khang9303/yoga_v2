import React from "react";
import { Card, Empty, Skeleton } from "antd";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DoanhThuKyItemResponse } from "../../types/thongKe";

interface RevenueChartProps {
  data: DoanhThuKyItemResponse[];
  loading: boolean;
  errorMessage?: string | null;
}

const formatVndCompact = (val: number): string => {
  if (Math.abs(val) >= 1_000_000) {
    return `${(val / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(val) >= 1_000) {
    return `${Math.round(val / 1_000)}k`;
  }
  return `${val}`;
};

const formatVndFull = (val: number): string =>
  `${(val ?? 0).toLocaleString("vi-VN")} ₫`;

export const RevenueChart: React.FC<RevenueChartProps> = ({
  data,
  loading,
  errorMessage,
}) => {
  return (
    <Card
      title="Doanh thu theo thời gian (kèm kỳ trước)"
      style={{
        borderColor: "#E4E1D8",
        borderRadius: 10,
        background: "#FFFFFF",
        height: "100%",
      }}
    >
      {loading ? (
        <Skeleton active paragraph={{ rows: 6 }} />
      ) : errorMessage ? (
        <Empty description={errorMessage} />
      ) : !data.length ? (
        <Empty description="Chưa có dữ liệu doanh thu trong kỳ" />
      ) : (
        <div style={{ width: "100%", height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E4E1D8" />
              <XAxis
                dataKey="mocThoiGian"
                tick={{ fill: "#5E6E69", fontSize: 12 }}
              />
              <YAxis
                tickFormatter={formatVndCompact}
                tick={{ fill: "#5E6E69", fontSize: 12 }}
              />
              <Tooltip
                formatter={(value, name) => [
                  formatVndFull(Number(value ?? 0)),
                  name === "doanhThu"
                    ? "Doanh thu kỳ này"
                    : "Doanh thu kỳ trước",
                ]}
              />
              <Bar
                dataKey="doanhThu"
                name="doanhThu"
                fill="#5B8E7D"
                radius={[4, 4, 0, 0]}
                maxBarSize={36}
              />
              <Line
                type="monotone"
                dataKey="doanhThuKyTruoc"
                name="doanhThuKyTruoc"
                stroke="#D9885B"
                strokeWidth={2}
                dot={{ r: 3, fill: "#D9885B" }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
};
