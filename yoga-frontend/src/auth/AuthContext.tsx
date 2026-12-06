import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { authApi } from "../api/authApi";
import type { AuthResponse, UserInfo, VaiTroCode } from "../types/auth";

interface AuthContextValue {
  token: string | null;
  user: UserInfo | null;
  isAuthenticated: boolean;
  login: (data: AuthResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export function getDefaultRouteByRole(role: VaiTroCode): string {
  switch (role) {
    case "ROLE_ADMIN":
      return "/admin";
    case "ROLE_LE_TAN":
      return "/le-tan";
    case "ROLE_HLV":
      return "/huan-luyen-vien";
    case "ROLE_HOC_VIEN":
    default:
      return "/hoc-vien";
  }
}

// eslint-disable-next-line react-refresh/only-export-components
export function getRoleLabel(role: VaiTroCode): string {
  switch (role) {
    case "ROLE_ADMIN":
      return "Quản trị viên";
    case "ROLE_LE_TAN":
      return "Lễ tân";
    case "ROLE_HLV":
      return "Huấn luyện viên";
    case "ROLE_HOC_VIEN":
      return "Học viên";
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("accessToken"),
  );
  const [user, setUser] = useState<UserInfo | null>(() => {
    const raw = localStorage.getItem("authUser");
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserInfo;
    } catch {
      return null;
    }
  });

  const login = useCallback((data: AuthResponse) => {
    localStorage.setItem("accessToken", data.accessToken);
    localStorage.setItem("authUser", JSON.stringify(data.user));
    setToken(data.accessToken);
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("authUser");
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [logout]);

  useEffect(() => {
    if (!token) return;
    let isMounted = true;
    authApi
      .getMe()
      .then((me) => {
        if (!isMounted) return;
        const syncedUser: UserInfo = {
          id: me.id,
          hoTen: me.hoTen,
          email: me.email,
          vaiTro: me.vaiTro,
          hlvId: me.hlvId,
        };
        localStorage.setItem("authUser", JSON.stringify(syncedUser));
        setUser(syncedUser);
      })
      .catch(() => {
        // Interceptor 401 trong axiosClient sẽ tự phát sự kiện đăng xuất nếu token hỏng/hết hạn
      });
    return () => {
      isMounted = false;
    };
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
    }),
    [token, user, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth phải được sử dụng bên trong AuthProvider");
  }
  return context;
}
