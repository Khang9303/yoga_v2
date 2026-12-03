import { Button, Dropdown, Layout, Menu, Space, Typography } from "antd";
import type { MenuProps } from "antd";
import {
  DashboardOutlined,
  LogoutOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  getDefaultRouteByRole,
  getRoleLabel,
  useAuth,
} from "../auth/AuthContext";

const { Header, Content, Footer } = Layout;
const { Text } = Typography;

export default function PublicLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  const navItems: MenuProps["items"] = [
    { key: "/", label: <Link to="/">Trang chủ</Link> },
    { key: "/khoa-hoc", label: <Link to="/khoa-hoc">Khóa học</Link> },
    { key: "/hlv", label: <Link to="/hlv">Huấn luyện viên</Link> },
    { key: "/phong-tap", label: <Link to="/phong-tap">Phòng tập</Link> },
  ];

  const selectedKey =
    navItems
      .find((item) => {
        const k = String(item?.key);
        return k === "/"
          ? location.pathname === "/"
          : location.pathname.startsWith(k);
      })
      ?.key?.toString() || "";

  const userMenuItems: MenuProps["items"] = user
    ? [
        {
          key: "dashboard",
          icon: <DashboardOutlined />,
          label: `Khu vực ${getRoleLabel(user.vaiTro)}`,
          onClick: () => navigate(getDefaultRouteByRole(user.vaiTro)),
        },
        { type: "divider" },
        {
          key: "logout",
          icon: <LogoutOutlined />,
          danger: true,
          label: "Đăng xuất",
          onClick: () => {
            logout();
            navigate("/dang-nhap");
          },
        },
      ]
    : [];

  return (
    <Layout style={{ minHeight: "100vh", background: "#F7F5F0" }}>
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
          zIndex: 100,
        }}
      >
        <div
          style={{ display: "flex", alignItems: "center", gap: 32, flex: 1 }}
        >
          <Link
            to="/"
            style={{
              color: "#3F6B5C",
              fontWeight: 700,
              fontSize: 18,
              letterSpacing: 0.3,
              whiteSpace: "nowrap",
            }}
          >
            SERENITY YOGA
          </Link>
          <Menu
            mode="horizontal"
            selectedKeys={selectedKey ? [selectedKey] : []}
            items={navItems}
            style={{ borderBottom: "none", flex: 1, minWidth: 260 }}
          />
        </div>

        <Space>
          {isAuthenticated && user ? (
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Button icon={<UserOutlined />}>
                {user.hoTen} ({getRoleLabel(user.vaiTro)})
              </Button>
            </Dropdown>
          ) : (
            <>
              <Link to="/dang-nhap">
                <Button>Đăng nhập</Button>
              </Link>
              <Link to="/dang-ky">
                <Button type="primary">Đăng ký</Button>
              </Link>
            </>
          )}
        </Space>
      </Header>

      <Content
        style={{
          maxWidth: 1200,
          width: "100%",
          margin: "0 auto",
          padding: "24px 16px",
        }}
      >
        <Outlet />
      </Content>

      <Footer
        style={{
          textAlign: "center",
          background: "#FFFFFF",
          borderTop: "1px solid #E4E1D8",
          color: "#5E6E69",
        }}
      >
        <Text type="secondary">
          Hệ thống Quản lý Phòng tập Yoga © 2026 – Tiểu luận tốt nghiệp
        </Text>
      </Footer>
    </Layout>
  );
}
