import React from "react";
import { Card, Empty, Skeleton, Tag } from "antd";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { LapDayLopItemResponse } from "../../types/thongKe";

interface FillRateChartProps {
  data: LapDayLopItemResponse[];
  loading: boolean;
  errorMessage?: string | null;
}

export const FillRateChart: React.FC<FillRateChartProps> = ({
  data,
  loading,
  errorMessage,
}) => {
  const below50Count = data.filter((item) => item.duoiNguong50).length;

  return (
    <Card
      title="Lấp đầy từng lớp (đỏ nếu dưới 50%)"
      extra={
        below50Count > 0 ? (
          <Tag color="error">{below50Count} lớp dưới 50%</Tag>
        ) : (
          <Tag color="success">Đạt ngưỡng</Tag>
        )
      }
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
        <Empty description="Chưa có lớp đang mở hoặc đang diễn ra" />
      ) : (
        <div style={{ width: "100%", height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 8, right: 20, left: 8, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E4E1D8" />
              <XAxis
                type="number"
                domain={[0, 100]}
                unit="%"
                tick={{ fill: "#5E6E69", fontSize: 12 }}
              />
              <YAxis
                type="category"
                dataKey="tenLop"
                width={150}
                tick={{ fill: "#2B3A36", fontSize: 12 }}
              />
              <Tooltip
                formatter={(value: unknown, _name, props) => {
                  const row = props?.payload as
                    | LapDayLopItemResponse
                    | undefined;
                  return [
                    `${Number(value ?? 0)}% (${row?.daDangKy ?? 0}/${row?.soHocVienToiDa ?? 0} chỗ)`,
                    "Tỷ lệ lấp đầy",
                  ];
                }}
              />
              <Bar
                dataKey="tyLeLapDayPhanTram"
                radius={[0, 4, 4, 0]}
                maxBarSize={26}
              >
                {data.map((entry) => (
                  <Cell
                    key={entry.lopHocId}
                    fill={entry.duoiNguong50 ? "#C8453B" : "#5B8E7D"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
};
