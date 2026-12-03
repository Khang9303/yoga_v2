import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Breadcrumb,
  Button,
  Card,
  Descriptions,
  Empty,
  Flex,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { TableProps } from "antd";
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Link, useNavigate, useParams } from "react-router-dom";
import { publicApi } from "../../api/publicApi";
import { useAuth } from "../../auth/AuthContext";
import type { PublicLopHocItem } from "../../types/danhmuc";
import {
  formatCurrencyVnd,
  formatDateVi,
  formatThuTrongTuan,
  formatTimeShort,
} from "../../utils/format";

const { Title, Paragraph, Text } = Typography;

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const {
    data: course,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["public-khoa-hoc-detail", id],
    queryFn: () => publicApi.getKhoaHocDetail(id!),
    enabled: Boolean(id),
  });

  const handleRegisterGroupClass = (lop: PublicLopHocItem) => {
    if (!course) return;
    const targetUrl = `/hoc-vien/dang-ky-khoa-hoc?khoaHocId=${course.khoaHocId}&lopHocId=${lop.lopHocId}`;

    if (!isAuthenticated || !user) {
      navigate(`/dang-nhap?redirect=${encodeURIComponent(targetUrl)}`);
      return;
    }

    if (user.vaiTro !== "ROLE_HOC_VIEN") {
      message.info(
        "Chức năng tự đăng ký trực tuyến dành cho tài khoản Học viên.",
      );
      return;
    }

    navigate(targetUrl);
  };

  const handleBookOneOnOne = () => {
    if (!course) return;
    const targetUrl = `/hoc-vien/dat-lich-1on1?khoaHocId=${course.khoaHocId}`;

    if (!isAuthenticated || !user) {
      navigate(`/dang-nhap?redirect=${encodeURIComponent(targetUrl)}`);
      return;
    }

    if (user.vaiTro !== "ROLE_HOC_VIEN") {
      message.info("Chức năng tự đặt lịch 1-on-1 dành cho tài khoản Học viên.");
      return;
    }

    navigate(targetUrl);
  };

  if (isLoading) {
    return (
      <Card>
        <Skeleton active paragraph={{ rows: 8 }} />
      </Card>
    );
  }

  if (isError || !course) {
    return (
      <Card>
        <Flex vertical gap="middle" align="start">
          <Alert
            type="error"
            showIcon
            message="Không tìm thấy khóa học"
            description="Khóa học bạn tìm kiếm không tồn tại hoặc hiện đã ngừng nhận đăng ký."
          />
          <Link to="/khoa-hoc">
            <Button icon={<ArrowLeftOutlined />}>
              Quay lại danh sách khóa học
            </Button>
          </Link>
        </Flex>
      </Card>
    );
  }

  const isGroup = course.loaiKhoaHoc === "NHOM";

  const columns: TableProps<PublicLopHocItem>["columns"] = [
    {
      title: "Tên lớp",
      dataIndex: "tenLop",
      key: "tenLop",
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: "Lịch học hàng tuần",
      key: "lichHoc",
      render: (_, record) => (
        <Space direction="vertical" size={2}>
          <Text strong style={{ color: "#3F6B5C" }}>
            {formatThuTrongTuan(record.thuTrongTuan)}
          </Text>
          <Text type="secondary" style={{ fontSize: 13 }}>
            <ClockCircleOutlined style={{ marginRight: 6 }} />
            {formatTimeShort(record.gioBatDau)} –{" "}
            {formatTimeShort(record.gioKetThuc)}
          </Text>
        </Space>
      ),
    },
    {
      title: "Khai giảng",
      dataIndex: "ngayBatDau",
      key: "ngayBatDau",
      render: (val: string) => formatDateVi(val),
    },
    {
      title: "Huấn luyện viên & Phòng",
      key: "hlvPhong",
      render: (_, record) => (
        <Space direction="vertical" size={2}>
          <span>
            <UserOutlined style={{ marginRight: 6, color: "#3F6B5C" }} />
            {record.tenHlv}
          </span>
          <Text type="secondary" style={{ fontSize: 13 }}>
            <EnvironmentOutlined style={{ marginRight: 6 }} />
            {record.tenPhong}
          </Text>
        </Space>
      ),
    },
    {
      title: "Chỗ trống",
      key: "conLai",
      align: "center",
      render: (_, record) => {
        if (record.conLai <= 0) {
          return <Tag color="error">Đã đầy ({record.soHocVienToiDa})</Tag>;
        }
        if (record.conLai <= 3) {
          return (
            <Tag color="warning">
              Còn {record.conLai} / {record.soHocVienToiDa} chỗ
            </Tag>
          );
        }
        return (
          <Tag color="success">
            Còn {record.conLai} / {record.soHocVienToiDa} chỗ
          </Tag>
        );
      },
    },
    {
      title: "Thao tác",
      key: "action",
      align: "right",
      render: (_, record) => (
        <Button
          type="primary"
          disabled={record.conLai <= 0}
          onClick={() => handleRegisterGroupClass(record)}
        >
          {record.conLai <= 0 ? "Hết chỗ" : "Đăng ký lớp"}
        </Button>
      ),
    },
  ];

  return (
    <Flex vertical gap="large">
      <Breadcrumb
        items={[
          { title: <Link to="/">Trang chủ</Link> },
          { title: <Link to="/khoa-hoc">Khóa học</Link> },
          { title: course.tenKhoaHoc },
        ]}
      />

      <Card style={{ borderColor: "#E4E1D8" }}>
        <Flex vertical gap="middle">
          <Flex justify="space-between" align="center" wrap="wrap" gap="small">
            {isGroup ? (
              <Tag
                style={{
                  backgroundColor: "#5B8E7D",
                  color: "#FFFFFF",
                  borderColor: "#5B8E7D",
                  fontSize: 13,
                  padding: "2px 10px",
                }}
              >
                Khóa học Lớp nhóm
              </Tag>
            ) : (
              <Tag
                style={{
                  backgroundColor: "#D9885B",
                  color: "#2B3A36",
                  borderColor: "#D9885B",
                  fontWeight: 600,
                  fontSize: 13,
                  padding: "2px 10px",
                }}
              >
                Khóa học Yoga 1-on-1
              </Tag>
            )}
            <Link to="/khoa-hoc">
              <Button icon={<ArrowLeftOutlined />}>Tất cả khóa học</Button>
            </Link>
          </Flex>

          <Title level={2} style={{ margin: 0, color: "#3F6B5C" }}>
            {course.tenKhoaHoc}
          </Title>

          <Paragraph
            style={{ fontSize: 15, color: "#2B3A36", marginBottom: 4 }}
          >
            {course.moTa ||
              "Chương trình luyện tập Yoga bài bản cùng huấn luyện viên chuyên môn."}
          </Paragraph>

          <Descriptions bordered column={{ xs: 1, sm: 3 }} size="middle">
            <Descriptions.Item label="Học phí trọn gói">
              <Text strong style={{ fontSize: 18, color: "#3F6B5C" }}>
                {formatCurrencyVnd(course.giaTien)}
              </Text>
            </Descriptions.Item>
            <Descriptions.Item label="Tổng số buổi">
              <CalendarOutlined style={{ marginRight: 6, color: "#3F6B5C" }} />
              <Text strong>{course.tongSoBuoi} buổi</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Thời hạn sử dụng">
              <ClockCircleOutlined
                style={{ marginRight: 6, color: "#3F6B5C" }}
              />
              <Text strong>
                {course.thoiHanNgay
                  ? `${course.thoiHanNgay} ngày kể từ ngày kích hoạt`
                  : "Không giới hạn"}
              </Text>
            </Descriptions.Item>
          </Descriptions>
        </Flex>
      </Card>

      {isGroup ? (
        <Card
          title={
            <Title level={4} style={{ margin: 0, color: "#3F6B5C" }}>
              Danh sách lớp đang mở đăng ký
            </Title>
          }
          style={{ borderColor: "#E4E1D8" }}
        >
          {course.lopDangMo.length === 0 ? (
            <Empty description="Hiện chưa có đợt lớp mới nào mở đăng ký cho khóa học này. Vui lòng liên hệ lễ tân để được hỗ trợ." />
          ) : (
            <Table
              rowKey="lopHocId"
              columns={columns}
              dataSource={course.lopDangMo}
              pagination={false}
              scroll={{ x: 760 }}
            />
          )}
        </Card>
      ) : (
        <Card style={{ borderColor: "#E4E1D8" }}>
          <Flex justify="space-between" align="center" wrap="wrap" gap="large">
            <Flex vertical gap="xs" style={{ maxWidth: 680 }}>
              <Title level={4} style={{ margin: 0, color: "#3F6B5C" }}>
                Lộ trình tập luyện 1 kèm 1 linh hoạt theo lịch cá nhân
              </Title>
              <Text type="secondary">
                <CheckCircleOutlined
                  style={{ color: "#4E8A6E", marginRight: 6 }}
                />
                Sau khi đăng nhập tài khoản học viên, bạn có thể chủ động chọn
                Huấn luyện viên, ngày tập và khung giờ trống phù hợp nhất.
              </Text>
            </Flex>
            <Button type="primary" size="large" onClick={handleBookOneOnOne}>
              Đặt lịch 1-on-1
            </Button>
          </Flex>
        </Card>
      )}
    </Flex>
  );
}
