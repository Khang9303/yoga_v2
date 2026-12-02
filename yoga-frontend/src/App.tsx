import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Flex,
  Spin,
  Tag,
  Typography,
} from "antd";
import { CheckCircleOutlined, ReloadOutlined } from "@ant-design/icons";
import axiosClient from "./api/axiosClient";
import type { PingResponse } from "./types/api";

const { Title, Text } = Typography;

export default function App() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useQuery<PingResponse>({
      queryKey: ["public-ping"],
      queryFn: async () => {
        const res = await axiosClient.get<PingResponse>("/api/public/ping");
        return res.data;
      },
    });

  return (
    <div style={{ maxWidth: 680, margin: "64px auto", padding: "0 16px" }}>
      <Card>
        <Flex vertical gap="large" style={{ width: "100%" }}>
          <div>
            <Title level={3} style={{ marginBottom: 4, color: "#3F6B5C" }}>
              Hệ thống Quản lý Phòng tập Yoga
            </Title>
            <Text type="secondary">
              Kiểm tra kết nối nền chung (S0.5): React + Ant Design Bộ A ↔
              Spring Boot ↔ SQL Server
            </Text>
          </div>

          {isLoading && (
            <Flex
              vertical
              align="center"
              gap="small"
              style={{ padding: "24px 0" }}
            >
              <Spin size="large" />
              <Text type="secondary">Đang kết nối tới máy chủ Backend...</Text>
            </Flex>
          )}

          {isError && (
            <Alert
              type="error"
              showIcon
              message="Không thể kết nối tới Backend (cổng 8080)"
              description={
                error instanceof Error
                  ? error.message
                  : "Vui lòng kiểm tra server Spring Boot và cấu hình CORS."
              }
            />
          )}

          {data && (
            <Descriptions bordered column={1} size="middle">
              <Descriptions.Item label="Trạng thái API">
                <Tag color="#3F8F5B" icon={<CheckCircleOutlined />}>
                  {data.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Thông điệp">
                {data.message}
              </Descriptions.Item>
              <Descriptions.Item label="Kết nối SQL Server">
                <Tag
                  color={data.database === "CONNECTED" ? "#3F8F5B" : "#C8453B"}
                >
                  {data.database}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Thời gian máy chủ">
                {data.timestamp}
              </Descriptions.Item>
            </Descriptions>
          )}

          <Button
            type="primary"
            icon={<ReloadOutlined />}
            loading={isFetching}
            onClick={() => refetch()}
            style={{ alignSelf: "flex-start" }}
          >
            Kiểm tra lại kết nối
          </Button>
        </Flex>
      </Card>
    </div>
  );
}
