import React from "react";
import { Link } from "react-router-dom";
import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Empty,
  Row,
  Skeleton,
  Space,
  Tag,
  Typography,
} from "antd";
import {
  CheckCircleOutlined,
  EnvironmentOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { usePublicPhongTapList } from "../../hooks/usePublicPhongTap";

const { Title, Paragraph, Text } = Typography;

const TIEN_ICH_MAC_DINH = [
  "Thảm tập định tuyến TPE kháng khuẩn miễn phí",
  "Gạch tập (Yoga Block), dây đai và gối thiền đầy đủ",
  "Hệ thống điều hòa & lọc không khí dịu nhẹ",
];

const PhongTapPage: React.FC = () => {
  const { data: danhSachPhong, isLoading, isError } = usePublicPhongTapList();

  return (
    <div
      style={{ maxWidth: 1160, margin: "0 auto", padding: "32px 16px 48px" }}
    >
      <div style={{ marginBottom: 28 }}>
        <Text
          strong
          style={{
            color: "#5B8E7D",
            textTransform: "uppercase",
            letterSpacing: 1,
          }}
        >
          Cơ sở vật chất
        </Text>
        <Title level={2} style={{ margin: "4px 0 8px", color: "#2B3A36" }}>
          Không Gian Phòng Tập Tiêu Chuẩn
        </Title>
        <Paragraph style={{ marginBottom: 0, color: "#5E6E69", maxWidth: 720 }}>
          Phòng tập được thiết kế tách biệt tiếng ồn, sàn gỗ ấm áp và trang bị
          đầy đủ dụng cụ hỗ trợ giúp bạn tập trung trọn vẹn vào từng nhịp thở.
        </Paragraph>
      </div>

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Không thể tải danh sách phòng tập"
          description="Vui lòng kiểm tra kết nối máy chủ và thử tải lại trang."
          style={{ marginBottom: 24 }}
        />
      )}

      {isLoading ? (
        <Row gutter={[24, 24]}>
          {[1, 2].map((item) => (
            <Col xs={24} md={12} key={item}>
              <Card style={{ borderColor: "#E4E1D8" }}>
                <Skeleton active paragraph={{ rows: 4 }} />
              </Card>
            </Col>
          ))}
        </Row>
      ) : !danhSachPhong || danhSachPhong.length === 0 ? (
        <Card
          style={{
            borderColor: "#E4E1D8",
            textAlign: "center",
            padding: "24px 0",
          }}
        >
          <Empty description="Hiện chưa có phòng tập nào sẵn sàng hoạt động" />
        </Card>
      ) : (
        <Row gutter={[24, 24]}>
          {danhSachPhong.map((phong) => (
            <Col xs={24} md={12} key={phong.phongId}>
              <Card
                hoverable
                style={{
                  height: "100%",
                  borderColor: "#E4E1D8",
                }}
                bodyStyle={{
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <Space
                    align="start"
                    style={{
                      width: "100%",
                      justifyContent: "space-between",
                      marginBottom: 12,
                    }}
                  >
                    <Space>
                      <EnvironmentOutlined
                        style={{ fontSize: 22, color: "#3F6B5C" }}
                      />
                      <Title level={4} style={{ margin: 0, color: "#2B3A36" }}>
                        {phong.tenPhong}
                      </Title>
                    </Space>
                    <Tag color="#3F8F5B" style={{ marginRight: 0 }}>
                      Sẵn sàng
                    </Tag>
                  </Space>

                  <div style={{ marginBottom: 16 }}>
                    <Tag
                      icon={<TeamOutlined />}
                      style={{
                        backgroundColor: "#D9885B",
                        color: "#2B3A36",
                        border: "none",
                        fontWeight: 600,
                        padding: "2px 10px",
                      }}
                    >
                      Sức chứa tối đa: {phong.sucChua} học viên
                    </Tag>
                  </div>

                  <Paragraph style={{ color: "#5E6E69", lineHeight: 1.7 }}>
                    {phong.moTa ||
                      "Không gian thoáng đãng, sàn gỗ chống trượt tiêu chuẩn, phù hợp cho cả lớp nhóm và các buổi hướng dẫn chuyên sâu."}
                  </Paragraph>

                  <Divider
                    style={{ margin: "16px 0", borderColor: "#E4E1D8" }}
                  />

                  <Space
                    direction="vertical"
                    size={6}
                    style={{ marginBottom: 20 }}
                  >
                    {TIEN_ICH_MAC_DINH.map((item) => (
                      <Text
                        key={item}
                        style={{ color: "#2B3A36", fontSize: 13 }}
                      >
                        <CheckCircleOutlined
                          style={{ color: "#5B8E7D", marginRight: 8 }}
                        />
                        {item}
                      </Text>
                    ))}
                  </Space>
                </div>

                <Link to="/khoa-hoc">
                  <Button type="primary" block>
                    Xem các khóa học đang mở
                  </Button>
                </Link>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
};

export default PhongTapPage;
