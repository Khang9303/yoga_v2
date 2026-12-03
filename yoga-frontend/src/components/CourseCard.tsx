import { Button, Card, Flex, Space, Tag, Typography } from "antd";
import {
  ArrowRightOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { Link } from "react-router-dom";
import type { PublicKhoaHoc } from "../types/danhmuc";
import { formatCurrencyVnd } from "../utils/format";

const { Title, Paragraph, Text } = Typography;

interface CourseCardProps {
  course: PublicKhoaHoc;
}

export default function CourseCard({ course }: CourseCardProps) {
  const isGroup = course.loaiKhoaHoc === "NHOM";

  return (
    <Card
      hoverable
      style={{
        height: "100%",
        borderColor: "#E4E1D8",
        display: "flex",
        flexDirection: "column",
      }}
      styles={{
        body: {
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 16,
        },
      }}
    >
      <Flex vertical gap="small">
        <Flex justify="space-between" align="center" wrap="wrap" gap="small">
          {isGroup ? (
            <Tag
              style={{
                backgroundColor: "#5B8E7D",
                color: "#FFFFFF",
                borderColor: "#5B8E7D",
                fontWeight: 500,
              }}
            >
              Lớp nhóm
            </Tag>
          ) : (
            <Tag
              style={{
                backgroundColor: "#D9885B",
                color: "#2B3A36",
                borderColor: "#D9885B",
                fontWeight: 600,
              }}
            >
              Yoga 1-on-1
            </Tag>
          )}
          <Text strong style={{ fontSize: 17, color: "#3F6B5C" }}>
            {formatCurrencyVnd(course.giaTien)}
          </Text>
        </Flex>

        <Title level={5} style={{ margin: "4px 0 0", color: "#2B3A36" }}>
          {course.tenKhoaHoc}
        </Title>

        <Paragraph
          type="secondary"
          ellipsis={{ rows: 3 }}
          style={{ marginBottom: 0, minHeight: 66 }}
        >
          {course.moTa ||
            "Chương trình luyện tập Yoga bài bản cùng đội ngũ huấn luyện viên chuyên nghiệp."}
        </Paragraph>
      </Flex>

      <Flex vertical gap="middle">
        <Space size="middle" wrap style={{ color: "#5E6E69", fontSize: 13 }}>
          <span>
            <CalendarOutlined style={{ marginRight: 6, color: "#3F6B5C" }} />
            {course.tongSoBuoi} buổi
          </span>
          <span>
            <ClockCircleOutlined style={{ marginRight: 6, color: "#3F6B5C" }} />
            {course.thoiHanNgay
              ? `Hạn ${course.thoiHanNgay} ngày`
              : "Không giới hạn hạn dùng"}
          </span>
        </Space>

        <Link to={`/khoa-hoc/${course.khoaHocId}`}>
          <Button
            type="primary"
            block
            icon={<ArrowRightOutlined />}
            iconPosition="end"
          >
            Xem chi tiết & Đăng ký
          </Button>
        </Link>
      </Flex>
    </Card>
  );
}
