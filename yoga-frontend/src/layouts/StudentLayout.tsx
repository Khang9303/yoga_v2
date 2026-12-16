import { Badge, Button, Layout, Menu, Space, Tag, Typography } from "antd";
import type { MenuProps } from "antd";
import {
  CalendarOutlined,
  CompassOutlined,
  CreditCardOutlined,
  FormOutlined,
  GiftOutlined,
  HomeOutlined,
  LogoutOutlined,
  MessageOutlined,
  PlusCircleOutlined,
  StarOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { ChatProvider, useChatContext } from "../context/ChatProvider";

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

function StudentLayoutShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { unreadCount } = useChatContext();

  const selectedKey = location.pathname.startsWith("/hoc-vien/dang-ky")
    ? "/hoc-vien/dang-ky-khoa-hoc"
    : location.pathname.startsWith("/hoc-vien/tin-nhan") ||
        location.pathname.startsWith("/hoc-vien/chat")
      ? "/hoc-vien/tin-nhan"
      : location.pathname;

  const menuItems: MenuProps["items"] = [
    {
      key: "/hoc-vien",
      icon: <HomeOutlined />,
      label: <Link to="/hoc-vien">Tổng quan</Link>,
    },
    {
      key: "/hoc-vien/dang-ky-khoa-hoc",
      icon: <FormOutlined />,
      label: <Link to="/hoc-vien/dang-ky-khoa-hoc">Đăng ký lớp nhóm</Link>,
    },
    {
      key: "/hoc-vien/lich",
      icon: <CalendarOutlined />,
      label: <Link to="/hoc-vien/lich">Thời khóa biểu</Link>,
    },
    {
      key: "/hoc-vien/goi-cua-toi",
      icon: <GiftOutlined />,
      label: <Link to="/hoc-vien/goi-cua-toi">Gói tập của tôi</Link>,
    },
    {
      key: "/hoc-vien/dat-lich-1on1",
      icon: <PlusCircleOutlined />,
      label: <Link to="/hoc-vien/dat-lich-1on1">Đặt lịch 1-on-1</Link>,
    },
    {
      key: "/hoc-vien/danh-gia",
      icon: <StarOutlined />,
      label: <Link to="/hoc-vien/danh-gia">Đánh giá buổi học</Link>,
    },
    {
      key: "/hoc-vien/hoa-don",
      icon: <CreditCardOutlined />,
      label: <Link to="/hoc-vien/hoa-don">Giao dịch & Hóa đơn</Link>,
    },
    {
      key: "/hoc-vien/tin-nhan",
      icon: <MessageOutlined />,
      label: (
        <Link
          to="/hoc-vien/tin-nhan"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span>Tin nhắn</span>
          <Badge
            count={unreadCount}
            size="small"
            style={{ backgroundColor: "#D9885B", color: "#2B3A36" }}
          />
        </Link>
      ),
    },
    {
      key: "/hoc-vien/ho-so",
      icon: <UserOutlined />,
      label: <Link to="/hoc-vien/ho-so">Hồ sơ & Sức khỏe</Link>,
    },
    { type: "divider" },
    {
      key: "/khoa-hoc",
      icon: <CompassOutlined />,
      label: <Link to="/khoa-hoc">Khám phá khóa học</Link>,
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/dang-nhap");
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        width={240}
        breakpoint="lg"
        collapsedWidth="0"
        style={{
          background: "#FFFFFF",
          borderRight: "1px solid #E4E1D8",
          position: "sticky",
          top: 0,
          height: "100vh",
          overflowY: "auto",
        }}
      >
        <div
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            padding: "0 20px",
            borderBottom: "1px solid #E4E1D8",
          }}
        >
          <Link
            to="/"
            style={{ color: "#3F6B5C", fontWeight: 700, fontSize: 17 }}
          >
            SERENITY YOGA
          </Link>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          style={{ borderRight: 0, paddingTop: 8 }}
        />
      </Sider>

      <Layout style={{ background: "#F7F5F0", minWidth: 0 }}>
        <Header
          style={{
            background: "#FFFFFF",
            borderBottom: "1px solid #E4E1D8",
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "sticky",
            top: 0,
            zIndex: 10,
          }}
        >
          <Space>
            <Tag color="#3F6B5C">Học viên</Tag>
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

export default function StudentLayout() {
  return (
    <ChatProvider>
      <StudentLayoutShell />
    </ChatProvider>
  );
}
