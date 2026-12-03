import React from "react";
import { Link, useParams } from "react-router-dom";
import {
  Alert,
  Avatar,
  Breadcrumb,
  Button,
  Card,
  Col,
  Divider,
  Empty,
  Row,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { usePublicHlvDetail } from "../../hooks/usePublicHlv";
import type { LopPhuTrachPublic } from "../../types/hlv";

const { Title, Paragraph, Text } = Typography;

const formatThuTrongTuan = (thuStr: string): string => {
  return thuStr
    .split(",")
    .map((t) => (t.trim() === "8" ? "CN" : `Thứ ${t.trim()}`))
    .join(" - ");
};

const HlvDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const hlvId = Number(id);
  const { data: hlv, isLoading, isError } = usePublicHlvDetail(hlvId);

  const columns: ColumnsType<LopPhuTrachPublic> = [
    {
      title: "Tên lớp",
      dataIndex: "tenLop",
      key: "tenLop",
      render: (text: string, record) => (
        <div>
          <Text strong style={{ color: "#2B3A36", display: "block" }}>
            {text}
          </Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Khóa: {record.tenKhoaHoc}
          </Text>
        </div>
      ),
    },
    {
      title: "Lịch học trong tuần",
      key: "lichHoc",
      render: (_, record) => (
        <div>
          <Tag color="#5B8E7D">{formatThuTrongTuan(record.thuTrongTuan)}</Tag>
          <div style={{ marginTop: 4, fontSize: 13, color: "#2B3A36" }}>
            {record.gioBatDau} – {record.gioKetThuc}
          </div>
        </div>
      ),
    },
    {
      title: "Phòng tập",
      dataIndex: "tenPhong",
      key: "tenPhong",
    },
    {
      title: "Khai giảng",
      dataIndex: "ngayBatDau",
      key: "ngayBatDau",
    },
    {
      title: "Trạng thái",
      dataIndex: "trangThai",
      key: "trangThai",
      render: (trangThai: LopPhuTrachPublic["trangThai"]) =>
        trangThai === "MO_DANG_KY" ? (
          <Tag color="#3F8F5B">Mở đăng ký</Tag>
        ) : (
          <Tag color="#3A7CA5">Đang diễn ra</Tag>
        ),
    },
    {
      title: "Thao tác",
      key: "action",
      align: "right",
      render: (_, record) => (
        <Link to={`/khoa-hoc/${record.khoaHocId}`}>
          <Button type="primary" size="small">
            Xem khóa & Đăng ký
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <div
      style={{ maxWidth: 1160, margin: "0 auto", padding: "28px 16px 48px" }}
    >
      <Breadcrumb
        style={{ marginBottom: 20 }}
        items={[
          { title: <Link to="/">Trang chủ</Link> },
          { title: <Link to="/hlv">Huấn luyện viên</Link> },
          { title: hlv ? hlv.hoTen : "Chi tiết huấn luyện viên" },
        ]}
      />

      {isLoading && (
        <Card style={{ borderColor: "#E4E1D8" }}>
          <Skeleton active avatar paragraph={{ rows: 5 }} />
        </Card>
      )}

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Không tìm thấy hồ sơ huấn luyện viên"
          description="Huấn luyện viên không tồn tại hoặc hiện đã ngừng hoạt động."
          action={
            <Link to="/hlv">
              <Button size="small">Quay lại danh sách</Button>
            </Link>
          }
        />
      )}

      {!isLoading && !isError && hlv && (
        <>
          <Card style={{ borderColor: "#E4E1D8", marginBottom: 24 }}>
            <Row gutter={[24, 24]} align="middle">
              <Col xs={24} md={6} style={{ textAlign: "center" }}>
                <Avatar
                  size={104}
                  icon={<UserOutlined />}
                  style={{ backgroundColor: "#3F6B5C", color: "#FFFFFF" }}
                />
              </Col>
              <Col xs={24} md={18}>
                <Space wrap style={{ marginBottom: 8 }}>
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
                  <Tag color="#5B8E7D">{hlv.chuyenMon || "Yoga Tổng Hợp"}</Tag>
                </Space>

                <Title
                  level={2}
                  style={{ margin: "4px 0 12px", color: "#2B3A36" }}
                >
                  {hlv.hoTen}
                </Title>

                <Divider style={{ margin: "12px 0", borderColor: "#E4E1D8" }} />

                <Text
                  strong
                  style={{
                    color: "#2B3A36",
                    display: "block",
                    marginBottom: 6,
                  }}
                >
                  Giới thiệu chuyên môn & Tiểu sử
                </Text>
                <Paragraph
                  style={{ color: "#5E6E69", marginBottom: 0, lineHeight: 1.7 }}
                >
                  {hlv.tieuSu ||
                    "Huấn luyện viên chuyên sâu về định tuyến cơ thể, kết hợp hơi thở chánh niệm giúp học viên cải thiện sức khỏe bền vững."}
                </Paragraph>
              </Col>
            </Row>
          </Card>

          <Card
            style={{ borderColor: "#E4E1D8" }}
            title={
              <Space>
                <CalendarOutlined style={{ color: "#3F6B5C" }} />
                <span style={{ color: "#2B3A36" }}>
                  Các lớp nhóm đang phụ trách ({hlv.lopDangPhuTrach.length})
                </span>
              </Space>
            }
            extra={
              <Link to="/hlv">
                <Button icon={<ArrowLeftOutlined />}>Danh sách HLV</Button>
              </Link>
            }
          >
            {hlv.lopDangPhuTrach.length === 0 ? (
              <Empty description="Hiện tại huấn luyện viên chưa có lớp nhóm nào mở đăng ký" />
            ) : (
              <Table<LopPhuTrachPublic>
                rowKey="lopHocId"
                columns={columns}
                dataSource={hlv.lopDangPhuTrach}
                pagination={false}
                scroll={{ x: 720 }}
              />
            )}
          </Card>
        </>
      )}
    </div>
  );
};

export default HlvDetailPage;
