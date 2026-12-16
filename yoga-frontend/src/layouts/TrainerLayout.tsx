import { Badge, Button, Layout, Menu, Space, Tag, Typography } from "antd";
import type { MenuProps } from "antd";
import {
  CalendarOutlined,
  HomeOutlined,
  LogoutOutlined,
  MessageOutlined,
  StarOutlined,
} from "@ant-design/icons";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { ChatProvider, useChatContext } from "../context/ChatProvider";

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const SIDER_WIDTH = 240;

function TrainerLayoutShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { unreadCount } = useChatContext();

  const selectedKey =
    location.pathname.startsWith("/huan-luyen-vien/tin-nhan") ||
    location.pathname.startsWith("/huan-luyen-vien/chat")
      ? "/huan-luyen-vien/tin-nhan"
      : location.pathname;

  const menuItems: MenuProps["items"] = [
    {
      key: "/huan-luyen-vien",
      icon: <HomeOutlined />,
      label: <Link to="/huan-luyen-vien">Tổng quan HLV</Link>,
    },
    {
      key: "/huan-luyen-vien/lich",
      icon: <CalendarOutlined />,
      label: <Link to="/huan-luyen-vien/lich">Lịch dạy & Điểm danh</Link>,
    },
    {
      key: "/huan-luyen-vien/danh-gia",
      icon: <StarOutlined />,
      label: <Link to="/huan-luyen-vien/danh-gia">Đánh giá của tôi</Link>,
    },
    {
      key: "/huan-luyen-vien/tin-nhan",
      icon: <MessageOutlined />,
      label: (
        <Link
          to="/huan-luyen-vien/tin-nhan"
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
  ];

  const handleLogout = () => {
    logout();
    navigate("/dang-nhap");
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        width={SIDER_WIDTH}
        breakpoint="lg"
        collapsedWidth="0"
        style={{
          position: "fixed",
          top: 0,
          bottom: 0,
          left: 0,
          height: "100vh",
          overflowY: "auto",
          zIndex: 100,
          background: "#FFFFFF",
          borderRight: "1px solid #E4E1D8",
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

      <Layout style={{ marginLeft: SIDER_WIDTH, background: "#F7F5F0" }}>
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
            <Tag color="#5B8E7D">Huấn luyện viên</Tag>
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

export default function TrainerLayout() {
  return (
    <ChatProvider>
      <TrainerLayoutShell />
    </ChatProvider>
  );
}
