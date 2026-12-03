import { Button, Card, Result } from "antd";
import { useNavigate } from "react-router-dom";
import { getDefaultRouteByRole, useAuth } from "../../auth/AuthContext";

export default function ForbiddenPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const handleBack = () => {
    if (isAuthenticated && user) {
      navigate(getDefaultRouteByRole(user.vaiTro));
    } else {
      navigate("/");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        background: "#F7F5F0",
      }}
    >
      <Card style={{ maxWidth: 480, width: "100%" }}>
        <Result
          status="403"
          title="403 – Không có quyền truy cập"
          subTitle="Tài khoản của bạn không được phân quyền để mở trang này."
          extra={
            <Button type="primary" onClick={handleBack}>
              Quay về trang chính của tôi
            </Button>
          }
        />
      </Card>
    </div>
  );
}
