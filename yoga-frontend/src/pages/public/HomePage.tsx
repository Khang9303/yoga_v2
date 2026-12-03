import React from "react";
import { Link } from "react-router-dom";
import {
  Alert,
  Avatar,
  Button,
  Card,
  Col,
  Row,
  Skeleton,
  Space,
  Tag,
  Typography,
} from "antd";
import {
  CalendarOutlined,
  CheckCircleFilled,
  EnvironmentOutlined,
  HeartOutlined,
  ScheduleOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { usePublicHomeOverview } from "../../hooks/usePublicHome";
import { usePageTitle } from "../../hooks/usePageTitle";

const { Title, Paragraph, Text } = Typography;

const LY_DO_CHON = [
  {
    key: "lich-trinh",
    icon: <CalendarOutlined style={{ fontSize: 22, color: "#3F6B5C" }} />,
    tieuDe: "Lịch tập rõ ràng, giữ chỗ minh bạch",
    moTa: "Theo dõi lịch khai giảng lớp nhóm, khung giờ rảnh 1-on-1 và số buổi còn lại trực tiếp trên hệ thống.",
  },
  {
    key: "hlv",
    icon: <UserOutlined style={{ fontSize: 22, color: "#3F6B5C" }} />,
    tieuDe: "HLV đồng hành sát sao từng buổi",
    moTa: "Đội ngũ huấn luyện viên hướng dẫn định tuyến chuẩn xác, hỗ trợ điểm danh và ghi nhận tiến độ tập luyện.",
  },
  {
    key: "phong-tap",
    icon: <EnvironmentOutlined style={{ fontSize: 22, color: "#3F6B5C" }} />,
    tieuDe: "Không gian yên tĩnh, đầy đủ dụng cụ",
    moTa: "Phòng tập sàn gỗ chống trượt, ánh sáng dịu nhẹ cùng thảm, gạch và dây tập chuẩn bị sẵn cho mỗi ca.",
  },
  {
    key: "suc-khoe",
    icon: <HeartOutlined style={{ fontSize: 22, color: "#3F6B5C" }} />,
    tieuDe: "Cá nhân hóa an toàn sức khỏe",
    moTa: "Học viên chủ động cập nhật mục tiêu, lưu ý sức khỏe và quyền chia sẻ thông tin với huấn luyện viên.",
  },
];

const formatCurrencyVnd = (amount: number): string =>
  `${Number(amount || 0).toLocaleString("vi-VN")} đ`;

const HomePage: React.FC = () => {
  usePageTitle("Trang chủ | YogaStudio - Quản lý Phòng tập Yoga");
  const { data, isLoading, isError } = usePublicHomeOverview();

  const khoaHocNoiBat = data?.khoaHocNoiBat ?? [];
  const hlvTieuBieu = data?.hlvTieuBieu ?? [];
  const tongPhong = data?.phongTapSanSang.length ?? 0;

  return (
    <div style={{ backgroundColor: "#F7F5F0" }}>
      {/* 1. Hero Section */}
      <section
        style={{
          background:
            "linear-gradient(135deg, #24342F 0%, #3F6B5C 65%, #5B8E7D 100%)",
          color: "#FFFFFF",
          padding: "64px 16px",
        }}
      >
        <div style={{ maxWidth: 1160, margin: "0 auto" }}>
          <Row gutter={[32, 32]} align="middle">
            <Col xs={24} lg={15}>
              <Tag
                style={{
                  backgroundColor: "#D9885B",
                  color: "#2B3A36",
                  border: "none",
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                Cân bằng Thân – Tâm – Trí
              </Tag>
              <Title
                level={1}
                style={{ color: "#FFFFFF", marginTop: 0, marginBottom: 16 }}
              >
                Luyện Tập Yoga Khoa Học, Chủ Động Lịch Trình Mỗi Ngày
              </Title>
              <Paragraph
                style={{
                  color: "#F7F5F0",
                  fontSize: 16,
                  lineHeight: 1.7,
                  marginBottom: 28,
                  maxWidth: 640,
                }}
              >
                Khám phá các gói lớp nhóm và Yoga 1-on-1, xem lịch khai giảng,
                kiểm tra chỗ trống theo thời gian thực và đăng ký giữ chỗ nhanh
                chóng.
              </Paragraph>
              <Space wrap size="middle">
                <Link to="/khoa-hoc">
                  <Button
                    type="primary"
                    size="large"
                    icon={<ScheduleOutlined />}
                    style={{ fontWeight: 600 }}
                  >
                    Xem khóa học
                  </Button>
                </Link>
                <Link to="/dang-ky">
                  <Button
                    size="large"
                    style={{
                      backgroundColor: "#D9885B",
                      borderColor: "#D9885B",
                      color: "#2B3A36",
                      fontWeight: 600,
                    }}
                  >
                    Đăng ký học viên
                  </Button>
                </Link>
              </Space>
            </Col>

            <Col xs={24} lg={9}>
              <Card
                style={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#E4E1D8",
                  borderRadius: 12,
                }}
              >
                <Space direction="vertical" size={16} style={{ width: "100%" }}>
                  <Text strong style={{ color: "#3F6B5C", fontSize: 15 }}>
                    Tổng quan phòng tập hiện tại
                  </Text>
                  <Row gutter={12}>
                    <Col span={8}>
                      <div
                        style={{
                          padding: "10px 6px",
                          backgroundColor: "#F7F5F0",
                          borderRadius: 10,
                          textAlign: "center",
                        }}
                      >
                        <div
                          style={{
                            fontSize: 22,
                            fontWeight: 700,
                            color: "#2B3A36",
                          }}
                        >
                          {isLoading ? "..." : khoaHocNoiBat.length}
                        </div>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          Khóa học
                        </Text>
                      </div>
                    </Col>
                    <Col span={8}>
                      <div
                        style={{
                          padding: "10px 6px",
                          backgroundColor: "#F7F5F0",
                          borderRadius: 10,
                          textAlign: "center",
                        }}
                      >
                        <div
                          style={{
                            fontSize: 22,
                            fontWeight: 700,
                            color: "#2B3A36",
                          }}
                        >
                          {isLoading ? "..." : hlvTieuBieu.length}
                        </div>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          HLV
                        </Text>
                      </div>
                    </Col>
                    <Col span={8}>
                      <div
                        style={{
                          padding: "10px 6px",
                          backgroundColor: "#F7F5F0",
                          borderRadius: 10,
                          textAlign: "center",
                        }}
                      >
                        <div
                          style={{
                            fontSize: 22,
                            fontWeight: 700,
                            color: "#2B3A36",
                          }}
                        >
                          {isLoading ? "..." : tongPhong}
                        </div>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          Phòng tập
                        </Text>
                      </div>
                    </Col>
                  </Row>
                  <Space direction="vertical" size={8}>
                    <Text style={{ color: "#2B3A36", fontSize: 13 }}>
                      <CheckCircleFilled
                        style={{ color: "#3F8F5B", marginRight: 8 }}
                      />
                      Hỗ trợ cả lớp nhóm định kỳ và ca 1-on-1
                    </Text>
                    <Text style={{ color: "#2B3A36", fontSize: 13 }}>
                      <CheckCircleFilled
                        style={{ color: "#3F8F5B", marginRight: 8 }}
                      />
                      Giữ chỗ có thời hạn, rõ số buổi & hạn sử dụng gói
                    </Text>
                  </Space>
                </Space>
              </Card>
            </Col>
          </Row>
        </div>
      </section>

      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "48px 16px" }}>
        {isError && (
          <Alert
            type="warning"
            showIcon
            message="Một số dữ liệu tổng quan chưa tải được từ máy chủ"
            description="Bạn vẫn có thể điều hướng trực tiếp sang các trang Khóa học, Huấn luyện viên hoặc Phòng tập."
            style={{ marginBottom: 28 }}
          />
        )}

        {/* 2. Khóa học nổi bật */}
        <section style={{ marginBottom: 52 }}>
          <Row
            justify="space-between"
            align="middle"
            style={{ marginBottom: 20 }}
          >
            <Col>
              <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
                Khóa Học Nổi Bật
              </Title>
              <Text style={{ color: "#5E6E69" }}>
                Các gói tập đang mở phù hợp cho người mới bắt đầu lẫn học viên
                duy trì đều đặn
              </Text>
            </Col>
            <Col>
              <Link to="/khoa-hoc">
                <Button
                  type="link"
                  style={{ color: "#3F6B5C", fontWeight: 600, padding: 0 }}
                >
                  Xem tất cả khóa học →
                </Button>
              </Link>
            </Col>
          </Row>

          {isLoading ? (
            <Row gutter={[24, 24]}>
              {[1, 2, 3].map((n) => (
                <Col xs={24} md={8} key={n}>
                  <Card style={{ borderColor: "#E4E1D8" }}>
                    <Skeleton active paragraph={{ rows: 3 }} />
                  </Card>
                </Col>
              ))}
            </Row>
          ) : (
            <Row gutter={[24, 24]}>
              {khoaHocNoiBat.map((kh) => (
                <Col xs={24} md={8} key={kh.khoaHocId}>
                  <Card
                    hoverable
                    style={{ height: "100%", borderColor: "#E4E1D8" }}
                    bodyStyle={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      height: "100%",
                    }}
                  >
                    <div>
                      <Space style={{ marginBottom: 10 }}>
                        <Tag color="#5B8E7D">
                          {kh.loaiKhoaHoc === "1ON1"
                            ? "Yoga 1-on-1"
                            : "Lớp nhóm"}
                        </Tag>
                        <Tag>{kh.tongSoBuoi} buổi</Tag>
                      </Space>
                      <Title
                        level={4}
                        style={{ margin: "4px 0 8px", color: "#2B3A36" }}
                      >
                        {kh.tenKhoaHoc}
                      </Title>
                      <Paragraph
                        ellipsis={{ rows: 2 }}
                        style={{ color: "#5E6E69", marginBottom: 16 }}
                      >
                        {kh.moTa ||
                          "Lộ trình tập luyện cân bằng thể lực, hơi thở và sự dẻo dai."}
                      </Paragraph>
                    </div>

                    <div>
                      <div
                        style={{
                          fontSize: 16,
                          fontWeight: 700,
                          color: "#3F6B5C",
                          marginBottom: 12,
                        }}
                      >
                        {formatCurrencyVnd(kh.giaTien)}
                      </div>
                      <Link to={`/khoa-hoc/${kh.khoaHocId}`}>
                        <Button type="primary" block>
                          Xem chi tiết
                        </Button>
                      </Link>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </section>

        {/* 3. HLV tiêu biểu */}
        <section style={{ marginBottom: 52 }}>
          <Row
            justify="space-between"
            align="middle"
            style={{ marginBottom: 20 }}
          >
            <Col>
              <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
                Huấn Luyện Viên Tiêu Biểu
              </Title>
              <Text style={{ color: "#5E6E69" }}>
                Gặp gỡ các huấn luyện viên phụ trách lớp nhóm và hướng dẫn cá
                nhân tại phòng tập
              </Text>
            </Col>
            <Col>
              <Link to="/hlv">
                <Button
                  type="link"
                  style={{ color: "#3F6B5C", fontWeight: 600, padding: 0 }}
                >
                  Xem tất cả HLV →
                </Button>
              </Link>
            </Col>
          </Row>

          {isLoading ? (
            <Row gutter={[24, 24]}>
              {[1, 2, 3].map((n) => (
                <Col xs={24} md={8} key={n}>
                  <Card style={{ borderColor: "#E4E1D8" }}>
                    <Skeleton active avatar paragraph={{ rows: 2 }} />
                  </Card>
                </Col>
              ))}
            </Row>
          ) : (
            <Row gutter={[24, 24]}>
              {hlvTieuBieu.map((hlv) => (
                <Col xs={24} md={8} key={hlv.hlvId}>
                  <Card
                    hoverable
                    style={{ height: "100%", borderColor: "#E4E1D8" }}
                    bodyStyle={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      height: "100%",
                    }}
                  >
                    <div>
                      <Space
                        align="center"
                        size={12}
                        style={{ marginBottom: 12 }}
                      >
                        <Avatar
                          size={48}
                          icon={<UserOutlined />}
                          style={{
                            backgroundColor: "#5B8E7D",
                            color: "#FFFFFF",
                          }}
                        />
                        <div>
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: 16,
                              color: "#2B3A36",
                            }}
                          >
                            {hlv.hoTen}
                          </div>
                          <Text style={{ color: "#3F6B5C", fontSize: 13 }}>
                            {hlv.chuyenMon || "Yoga Tổng Hợp"}
                          </Text>
                        </div>
                      </Space>
                      <Tag
                        style={{
                          backgroundColor: "#D9885B",
                          color: "#2B3A36",
                          border: "none",
                          fontWeight: 600,
                          marginBottom: 10,
                        }}
                      >
                        {hlv.soNamKinhNghiem} năm kinh nghiệm
                      </Tag>
                      <Paragraph
                        ellipsis={{ rows: 2 }}
                        style={{ color: "#5E6E69", marginBottom: 16 }}
                      >
                        {hlv.tieuSu ||
                          "Đồng hành hướng dẫn tư thế và hơi thở an toàn cho học viên."}
                      </Paragraph>
                    </div>

                    <Link to={`/hlv/${hlv.hlvId}`}>
                      <Button
                        block
                        style={{ borderColor: "#3F6B5C", color: "#3F6B5C" }}
                      >
                        Xem hồ sơ
                      </Button>
                    </Link>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </section>

        {/* 4. Lý do chọn phòng tập */}
        <section>
          <Title
            level={3}
            style={{ marginTop: 0, marginBottom: 8, color: "#2B3A36" }}
          >
            Vì Sao Học Viên Chọn Phòng Tập Của Chúng Tôi
          </Title>
          <Paragraph style={{ color: "#5E6E69", marginBottom: 20 }}>
            Quy trình vận hành minh bạch từ lúc chọn gói, đăng ký giữ chỗ đến
            khi theo dõi lịch học và điểm danh
          </Paragraph>

          <Row gutter={[20, 20]}>
            {LY_DO_CHON.map((item) => (
              <Col xs={24} sm={12} lg={6} key={item.key}>
                <Card
                  style={{
                    height: "100%",
                    borderColor: "#E4E1D8",
                    backgroundColor: "#FFFFFF",
                  }}
                >
                  <div style={{ marginBottom: 12 }}>{item.icon}</div>
                  <Title
                    level={5}
                    style={{ marginTop: 0, marginBottom: 8, color: "#2B3A36" }}
                  >
                    {item.tieuDe}
                  </Title>
                  <Paragraph
                    style={{ color: "#5E6E69", marginBottom: 0, fontSize: 13 }}
                  >
                    {item.moTa}
                  </Paragraph>
                </Card>
              </Col>
            ))}
          </Row>
        </section>
      </div>
    </div>
  );
};

export default HomePage;
