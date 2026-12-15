import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Alert, Card, Spin, Typography } from "antd";
import { getDefaultRouteByRole, useAuth } from "../../auth/AuthContext";
import type { VaiTroCode } from "../../types/auth";

const { Title, Text } = Typography;

const VALID_ROLES: VaiTroCode[] = [
  "ROLE_ADMIN",
  "ROLE_LE_TAN",
  "ROLE_HLV",
  "ROLE_HOC_VIEN",
];

function normalizeRole(raw: string | null): VaiTroCode {
  if (raw && (VALID_ROLES as string[]).includes(raw)) {
    return raw as VaiTroCode;
  }
  return "ROLE_HOC_VIEN";
}

export default function OAuth2CallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const handledRef = useRef(false);

  const errParam = searchParams.get("error");
  const token = searchParams.get("token");
  const idParam = searchParams.get("id");
  const email = searchParams.get("email");
  const hoTen = searchParams.get("hoTen");
  const vaiTro = normalizeRole(searchParams.get("vaiTro"));

  const errorMsg = errParam
    ? errParam
    : !token
      ? "Chưa nhận được thông tin phiên đăng nhập từ Google."
      : null;

  useEffect(() => {
    if (!token || errParam || handledRef.current) return;
    handledRef.current = true;

    const parsedId = idParam ? Number(idParam) : 0;
    login({
      accessToken: token,
      user: {
        id: Number.isFinite(parsedId) ? parsedId : 0,
        email: email || "",
        hoTen: hoTen || email || "Người dùng Google",
        vaiTro,
      },
    });

    navigate(getDefaultRouteByRole(vaiTro), { replace: true });
  }, [token, errParam, idParam, email, hoTen, vaiTro, login, navigate]);

  return (
    <div style={{ maxWidth: 440, margin: "64px auto", padding: "0 16px" }}>
      <Card
        style={{
          borderRadius: 10,
          borderColor: "#E4E1D8",
          textAlign: "center",
        }}
      >
        <Title level={4} style={{ color: "#3F6B5C", marginTop: 0 }}>
          Đang xử lý đăng nhập Google
        </Title>
        {errorMsg ? (
          <Alert type="error" showIcon message={errorMsg} />
        ) : (
          <>
            <Spin size="large" style={{ margin: "16px 0" }} />
            <div>
              <Text type="secondary">Vui lòng đợi trong giây lát...</Text>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
