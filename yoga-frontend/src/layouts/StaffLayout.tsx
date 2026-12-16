import { useState } from "react";
import {
  Badge,
  Button,
  ConfigProvider,
  Drawer,
  Grid,
  Layout,
  Menu,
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
  MenuOutlined,
  MessageOutlined,
  PlusCircleOutlined,
  ReadOutlined,
  ScheduleOutlined,
  TeamOutlined,
  UserAddOutlined,
} from "@ant-design/icons";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { getRoleLabel, useAuth } from "../auth/AuthContext";
import { ChatProvider, useChatContext } from "../context/ChatProvider";

const { Header, Sider, Content } = Layout;
const { Text } = Typography;
const { useBreakpoint } = Grid;

const SIDER_WIDTH = 250;
const HEADER_HEIGHT = 64;

function ReceptionUnreadBadge() {
  const { unreadCount } = useChatContext();
  return (
    <Badge
      count={unreadCount}
      size="small"
      style={{ backgroundColor: "#D9885B", color: "#2B3A36" }}
    />
  );
}

export default function StaffLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const screens = useBreakpoint();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const isDesktopSider = Boolean(screens.lg);
  const isAdmin = user?.vaiTro === "ROLE_ADMIN";

  const selectedKey =
    !isAdmin &&
    (location.pathname.startsWith("/le-tan/tin-nhan") ||
      location.pathname.startsWith("/le-tan/chat"))
      ? "/le-tan/tin-nhan"
      : location.pathname;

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
    {
      key: "/le-tan/tin-nhan",
      icon: <MessageOutlined />,
      label: (
        <Link
          to="/le-tan/tin-nhan"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span>Tin nhắn</span>
          <ReceptionUnreadBadge />
        </Link>
      ),
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/dang-nhap");
  };

  const renderMenuContent = () => (
    <>
      <div
        style={{
          height: HEADER_HEIGHT,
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
            whiteSpace: "nowrap",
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
          selectedKeys={[selectedKey]}
          items={isAdmin ? adminMenuItems : receptionMenuItems}
          onClick={() => setMobileDrawerOpen(false)}
          style={{ background: "#24342F", borderRight: 0, paddingTop: 8 }}
        />
      </ConfigProvider>
    </>
  );

  const shell = (
    <Layout style={{ minHeight: "100vh" }}>
      {isDesktopSider && (
        <Sider
          width={SIDER_WIDTH}
          style={{
            background: "#24342F",
            position: "fixed",
            left: 0,
            top: 0,
            bottom: 0,
            height: "100vh",
            overflowY: "auto",
            zIndex: 100,
          }}
        >
          {renderMenuContent()}
        </Sider>
      )}

      {!isDesktopSider && (
        <Drawer
          placement="left"
          width={SIDER_WIDTH}
          open={mobileDrawerOpen}
          onClose={() => setMobileDrawerOpen(false)}
          closable={false}
          styles={{
            body: { padding: 0, background: "#24342F" },
          }}
        >
          {renderMenuContent()}
        </Drawer>
      )}

      <Layout
        style={{
          background: "#F7F5F0",
          marginLeft: isDesktopSider ? SIDER_WIDTH : 0,
          minWidth: 0,
        }}
      >
        <Header
          style={{
            background: "#FFFFFF",
            borderBottom: "1px solid #E4E1D8",
            padding: screens.sm ? "0 24px" : "0 12px",
            height: HEADER_HEIGHT,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            position: "fixed",
            top: 0,
            right: 0,
            left: isDesktopSider ? SIDER_WIDTH : 0,
            zIndex: 90,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              minWidth: 0,
              flex: 1,
            }}
          >
            {!isDesktopSider && (
              <Button
                type="text"
                icon={<MenuOutlined />}
                aria-label="Mở menu điều hướng"
                onClick={() => setMobileDrawerOpen(true)}
                style={{ flexShrink: 0 }}
              />
            )}
            <Tag
              color={isAdmin ? "#3F6B5C" : "#3A7CA5"}
              style={{ margin: 0, flexShrink: 0 }}
            >
              {user ? getRoleLabel(user.vaiTro) : "Nhân sự"}
            </Tag>
            {screens.sm && (
              <Text
                strong
                ellipsis
                style={{ lineHeight: 1.3, whiteSpace: "nowrap" }}
              >
                {user?.hoTen}
              </Text>
            )}
          </div>

          <Button
            icon={<LogoutOutlined />}
            onClick={handleLogout}
            size={screens.sm ? "middle" : "small"}
            style={{ flexShrink: 0 }}
          >
            {screens.sm ? "Đăng xuất" : "Thoát"}
          </Button>
        </Header>

        <Content
          style={{
            padding: screens.md
              ? `${HEADER_HEIGHT + 24}px 24px 24px`
              : `${HEADER_HEIGHT + 12}px 12px 12px`,
            minWidth: 0,
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );

  if (!isAdmin) {
    return <ChatProvider>{shell}</ChatProvider>;
  }

  return shell;
}
