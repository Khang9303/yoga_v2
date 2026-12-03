import {
  Button,
  ConfigProvider,
  Layout,
  Menu,
  Space,
  Tag,
  Typography,
  theme,
} from "antd";
import type { MenuProps } from "antd";
import {
  AppstoreOutlined,
  CalendarOutlined,
  CreditCardOutlined,
  DashboardOutlined,
  HomeOutlined,
  LogoutOutlined,
  MailOutlined,
  PlusCircleOutlined,
  ReadOutlined,
  ScheduleOutlined,
  TeamOutlined,
  UserAddOutlined,
} from "@ant-design/icons";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { getRoleLabel, useAuth } from "../auth/AuthContext";

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

export default function StaffLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isAdmin = user?.vaiTro === "ROLE_ADMIN";

  const adminMenuItems: MenuProps["items"] = [
    {
      key: "/admin",
      icon: <DashboardOutlined />,
      label: <Link to="/admin">Tổng quan Quản trị</Link>,
    },
    {
      key: "/admin/phong-tap",
      icon: <HomeOutlined />,
      label: <Link to="/admin/phong-tap">Quản lý Phòng tập</Link>,
    },
    {
      key: "/admin/khoa-hoc",
      icon: <ReadOutlined />,
      label: <Link to="/admin/khoa-hoc">Quản lý Khóa học</Link>,
    },
    {
      key: "/admin/nguoi-dung",
      icon: <TeamOutlined />,
      label: <Link to="/admin/nguoi-dung">Người dùng & Nhân sự</Link>,
    },
    {
      key: "/admin/lop-hoc",
      icon: <AppstoreOutlined />,
      label: <Link to="/admin/lop-hoc">Mở lớp & Sinh lịch</Link>,
    },
    {
      key: "/admin/lich",
      icon: <CalendarOutlined />,
      label: <Link to="/admin/lich">Lịch toàn phòng tập</Link>,
    },
    {
      key: "/admin/thanh-toan",
      icon: <CreditCardOutlined />,
      label: <Link to="/admin/thanh-toan">Thanh toán & Hóa đơn</Link>,
    },
    {
      key: "/admin/email",
      icon: <MailOutlined />,
      label: <Link to="/admin/email">Nhật ký Email</Link>,
    },
  ];

  const receptionMenuItems: MenuProps["items"] = [
    {
      key: "/le-tan",
      icon: <DashboardOutlined />,
      label: <Link to="/le-tan">Tổng quan Lễ tân</Link>,
    },
    {
      key: "/le-tan/hoc-vien",
      icon: <UserAddOutlined />,
      label: <Link to="/le-tan/hoc-vien">Tra cứu & Tạo học viên</Link>,
    },
    {
      key: "/le-tan/dat-lich",
      icon: <PlusCircleOutlined />,
      label: <Link to="/le-tan/dat-lich">Đặt lịch tại quầy</Link>,
    },
    {
      key: "/le-tan/thanh-toan",
      icon: <CreditCardOutlined />,
      label: <Link to="/le-tan/thanh-toan">Thu tiền & Xác nhận</Link>,
    },
    {
      key: "/le-tan/lich",
      icon: <ScheduleOutlined />,
      label: <Link to="/le-tan/lich">Lịch & Phòng trống</Link>,
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/dang-nhap");
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        width={250}
        breakpoint="lg"
        collapsedWidth="0"
        style={{ background: "#24342F" }}
      >
        <div
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            padding: "0 20px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
          }}
        >
          <Link
            to="/"
            style={{
              color: "#FFFFFF",
              fontWeight: 700,
              fontSize: 17,
              letterSpacing: 0.4,
            }}
          >
            SERENITY YOGA
          </Link>
        </div>

        <ConfigProvider
          theme={{
            algorithm: theme.darkAlgorithm,
            token: {
              colorPrimary: "#5B8E7D",
              colorBgContainer: "#24342F",
            },
          }}
        >
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[location.pathname]}
            items={isAdmin ? adminMenuItems : receptionMenuItems}
            style={{ background: "#24342F", borderRight: 0, paddingTop: 8 }}
          />
        </ConfigProvider>
      </Sider>

      <Layout style={{ background: "#F7F5F0" }}>
        <Header
          style={{
            background: "#FFFFFF",
            borderBottom: "1px solid #E4E1D8",
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Space>
            <Tag color={isAdmin ? "#3F6B5C" : "#3A7CA5"}>
              {user ? getRoleLabel(user.vaiTro) : "Nhân sự"}
            </Tag>
            <Text strong>{user?.hoTen}</Text>
          </Space>
          <Button icon={<LogoutOutlined />} onClick={handleLogout}>
            Đăng xuất
          </Button>
        </Header>

        <Content style={{ padding: 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
