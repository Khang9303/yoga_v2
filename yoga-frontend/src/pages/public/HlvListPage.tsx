import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Alert,
  Avatar,
  Button,
  Card,
  Col,
  Empty,
  Input,
  Row,
  Skeleton,
  Space,
  Tag,
  Typography,
} from "antd";
import { SearchOutlined, UserOutlined } from "@ant-design/icons";
import { usePublicHlvList } from "../../hooks/usePublicHlv";

const { Title, Paragraph, Text } = Typography;

const HlvListPage: React.FC = () => {
  const { data: danhSachHlv, isLoading, isError } = usePublicHlvList();
  const [keyword, setKeyword] = useState<string>("");

  const filteredList = useMemo(() => {
    if (!danhSachHlv) return [];
    const q = keyword.trim().toLowerCase();
    if (!q) return danhSachHlv;
    return danhSachHlv.filter(
      (hlv) =>
        hlv.hoTen.toLowerCase().includes(q) ||
        (hlv.chuyenMon && hlv.chuyenMon.toLowerCase().includes(q)),
    );
  }, [danhSachHlv, keyword]);

  return (
    <div style={{ maxWidth: 1160, margin: "0 auto", padding: "32px 16px" }}>
      <Row
        justify="space-between"
        align="bottom"
        gutter={[16, 16]}
        style={{ marginBottom: 28 }}
      >
        <Col xs={24} md={14}>
          <Text
            strong
            style={{
              color: "#5B8E7D",
              textTransform: "uppercase",
              letterSpacing: 1,
            }}
          >
            Đội ngũ giảng dạy
          </Text>
          <Title level={2} style={{ margin: "4px 0 8px", color: "#2B3A36" }}>
            Huấn Luyện Viên Chuyên Môn
          </Title>
          <Paragraph style={{ marginBottom: 0, color: "#5E6E69" }}>
            Đội ngũ huấn luyện viên giàu kinh nghiệm, tận tâm đồng hành từ nền
            tảng cơ bản đến trị liệu chuyên sâu.
          </Paragraph>
        </Col>
        <Col xs={24} md={10}>
          <Input
            allowClear
            size="large"
            prefix={<SearchOutlined style={{ color: "#5E6E69" }} />}
            placeholder="Tìm theo tên HLV hoặc chuyên môn..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </Col>
      </Row>

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Không thể tải danh sách huấn luyện viên"
          description="Vui lòng kiểm tra kết nối máy chủ và thử tải lại trang."
          style={{ marginBottom: 24 }}
        />
      )}

      {isLoading ? (
        <Row gutter={[24, 24]}>
          {[1, 2, 3].map((item) => (
            <Col xs={24} sm={12} lg={8} key={item}>
              <Card style={{ borderColor: "#E4E1D8" }}>
                <Skeleton active avatar paragraph={{ rows: 3 }} />
              </Card>
            </Col>
          ))}
        </Row>
      ) : filteredList.length === 0 ? (
        <Card
          style={{
            borderColor: "#E4E1D8",
            textAlign: "center",
            padding: "24px 0",
          }}
        >
          <Empty description="Không tìm thấy huấn luyện viên phù hợp" />
        </Card>
      ) : (
        <Row gutter={[24, 24]}>
          {filteredList.map((hlv) => (
            <Col xs={24} sm={12} lg={8} key={hlv.hlvId}>
              <Card
                hoverable
                style={{
                  height: "100%",
                  borderColor: "#E4E1D8",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
                bodyStyle={{
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <Space align="center" size={14} style={{ marginBottom: 16 }}>
                    <Avatar
                      size={56}
                      icon={<UserOutlined />}
                      style={{ backgroundColor: "#5B8E7D", color: "#FFFFFF" }}
                    />
                    <div>
                      <Title level={4} style={{ margin: 0, color: "#2B3A36" }}>
                        {hlv.hoTen}
                      </Title>
                      <Text style={{ color: "#3F6B5C", fontWeight: 500 }}>
                        {hlv.chuyenMon || "Yoga Tổng Hợp"}
                      </Text>
                    </div>
                  </Space>

                  <div style={{ marginBottom: 12 }}>
                    <Tag
                      style={{
                        backgroundColor: "#D9885B",
                        color: "#2B3A36",
                        border: "none",
                        fontWeight: 600,
                      }}
                    >
                      {hlv.soNamKinhNghiem} năm kinh nghiệm
                    </Tag>
                  </div>

                  <Paragraph
                    ellipsis={{ rows: 3 }}
                    style={{
                      color: "#5E6E69",
                      marginBottom: 20,
                      minHeight: 66,
                    }}
                  >
                    {hlv.tieuSu ||
                      "Chú trọng kỹ thuật định tuyến chuẩn xác, điều hòa hơi thở và phục hồi năng lượng cân bằng cho học viên."}
                  </Paragraph>
                </div>

                <Link to={`/hlv/${hlv.hlvId}`}>
                  <Button type="primary" block>
                    Xem hồ sơ & Lớp phụ trách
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

export default HlvListPage;
