import { Card, Descriptions, Flex, Tag, Typography } from "antd";
import { useAuth } from "../auth/AuthContext";

const { Title, Text } = Typography;

interface RolePlaceholderPageProps {
  title: string;
  stepCode: string;
  description: string;
}

export default function RolePlaceholderPage({
  title,
  stepCode,
  description,
}: RolePlaceholderPageProps) {
  const { user } = useAuth();

  return (
    <Card>
      <Flex vertical gap="middle">
        <Flex align="center" gap="small" wrap="wrap">
          <Title level={4} style={{ margin: 0, color: "#3F6B5C" }}>
            {title}
          </Title>
          <Tag color="#3A7CA5">Lộ trình {stepCode}</Tag>
        </Flex>

        <Text type="secondary">{description}</Text>

        {user && (
          <Descriptions
            bordered
            column={1}
            size="small"
            style={{ maxWidth: 520 }}
          >
            <Descriptions.Item label="Người dùng hiện tại">
              {user.hoTen}
            </Descriptions.Item>
            <Descriptions.Item label="Email">{user.email}</Descriptions.Item>
            <Descriptions.Item label="Vai trò">{user.vaiTro}</Descriptions.Item>
          </Descriptions>
        )}
      </Flex>
    </Card>
  );
}
