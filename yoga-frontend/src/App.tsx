import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import RolePlaceholderPage from "./components/RolePlaceholderPage";
import PublicLayout from "./layouts/PublicLayout";
import StaffLayout from "./layouts/StaffLayout";
import StudentLayout from "./layouts/StudentLayout";
import TrainerLayout from "./layouts/TrainerLayout";
import CourseDetailPage from "./pages/public/CourseDetailPage";
import CoursesPage from "./pages/public/CoursesPage";
import ForbiddenPage from "./pages/public/ForbiddenPage";
import LoginPage from "./pages/public/LoginPage";
import NotFoundPage from "./pages/public/NotFoundPage";
import RegisterPage from "./pages/public/RegisterPage";
import VerifyEmailPage from "./pages/public/VerifyEmailPage";
import ForgotPasswordPage from "./pages/public/ForgotPasswordPage";
import ResetPasswordPage from "./pages/public/ResetPasswordPage";
import OAuth2CallbackPage from "./pages/public/OAuth2CallbackPage";
import ProtectedRoute from "./routes/ProtectedRoute";
import HlvListPage from "./pages/public/HlvListPage";
import HlvDetailPage from "./pages/public/HlvDetailPage";
import PhongTapPage from "./pages/public/PhongTapPage";
import HomePage from "./pages/public/HomePage";
import DashboardPage from "./pages/admin/DashboardPage";
import AdminPhongTapPage from "./pages/admin/AdminPhongTapPage";
import AdminKhoaHocPage from "./pages/admin/AdminKhoaHocPage";
import AdminNguoiDungPage from "./pages/admin/AdminNguoiDungPage";
import AdminLopHocPage from "./pages/admin/AdminLopHocPage";
import AdminLichPage from "./pages/admin/AdminLichPage";
import AdminEmailPage from "./pages/admin/AdminEmailPage";
import StaffThanhToanPage from "./pages/admin/StaffThanhToanPage";
import StudentHoSoPage from "./pages/student/StudentHoSoPage";
import StudentDangKyKhoaHocPage from "./pages/student/StudentDangKyKhoaHocPage";
import StudentThanhToanChoPage from "./pages/student/StudentThanhToanChoPage";
import StudentHoaDonPage from "./pages/student/StudentHoaDonPage";
import StudentLichPage from "./pages/student/StudentLichPage";
import StudentGoiCuaToiPage from "./pages/student/StudentGoiCuaToiPage";
import StudentDatLich1On1Page from "./pages/student/StudentDatLich1On1Page";
import StudentDanhGiaPage from "./pages/student/StudentDanhGiaPage";
import { StudentChatPage } from "./pages/student/StudentChatPage";
import { TrainerChatPage } from "./pages/trainer/TrainerChatPage";
import { ReceptionChatPage } from "./pages/reception/ReceptionChatPage";
import ReceptionHocVienPage from "./pages/reception/ReceptionHocVienPage";
import ReceptionDatLichPage from "./pages/reception/ReceptionDatLichPage";
import ReceptionThanhToanPage from "./pages/reception/ReceptionThanhToanPage";
import ReceptionLichPage from "./pages/reception/ReceptionLichPage";
import TrainerLichPage from "./pages/trainer/TrainerLichPage";
import TrainerDanhGiaPage from "./pages/trainer/TrainerDanhGiaPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* 1. Khu vực công khai (Khách vãng lai) */}
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="/khoa-hoc" element={<CoursesPage />} />
            <Route path="/khoa-hoc/:id" element={<CourseDetailPage />} />
            <Route path="/hlv" element={<HlvListPage />} />
            <Route path="/hlv/:id" element={<HlvDetailPage />} />
            <Route path="/phong-tap" element={<PhongTapPage />} />
            <Route path="/dang-nhap" element={<LoginPage />} />
            <Route path="/dang-ky" element={<RegisterPage />} />
            <Route path="/xac-thuc-email" element={<VerifyEmailPage />} />
            <Route path="/quen-mat-khau" element={<ForgotPasswordPage />} />
            <Route path="/dat-lai-mat-khau" element={<ResetPasswordPage />} />
            <Route path="/oauth2/callback" element={<OAuth2CallbackPage />} />
          </Route>

          {/* 2. Khu vực Học viên */}
          <Route
            path="/hoc-vien"
            element={
              <ProtectedRoute roles={["ROLE_HOC_VIEN"]}>
                <StudentLayout />
              </ProtectedRoute>
            }
          >
            <Route
              index
              element={
                <RolePlaceholderPage
                  title="Bảng điều khiển Học viên"
                  stepCode="HV"
                  description="Theo dõi gói tập đang hoạt động, lịch học sắp tới và thông tin sức khỏe."
                />
              }
            />
            <Route
              path="dang-ky-khoa-hoc"
              element={<StudentDangKyKhoaHocPage />}
            />
            <Route
              path="dang-ky/:id/thanh-toan"
              element={<StudentThanhToanChoPage />}
            />
            <Route path="lich" element={<StudentLichPage />} />
            <Route path="goi-cua-toi" element={<StudentGoiCuaToiPage />} />
            <Route path="dat-lich-1on1" element={<StudentDatLich1On1Page />} />
            <Route path="danh-gia" element={<StudentDanhGiaPage />} />
            <Route path="hoa-don" element={<StudentHoaDonPage />} />
            <Route path="tin-nhan" element={<StudentChatPage />} />
            <Route path="tin-nhan/:nguoiDungId" element={<StudentChatPage />} />
            <Route path="chat" element={<StudentChatPage />} />
            <Route path="ho-so" element={<StudentHoSoPage />} />
          </Route>

          {/* 3. Khu vực Huấn luyện viên */}
          <Route
            path="/huan-luyen-vien"
            element={
              <ProtectedRoute roles={["ROLE_HLV"]}>
                <TrainerLayout />
              </ProtectedRoute>
            }
          >
            <Route
              index
              element={
                <RolePlaceholderPage
                  title="Bảng điều khiển Huấn luyện viên"
                  stepCode="HL.1"
                  description="Quản lý lịch giảng dạy lớp nhóm, ca 1-on-1 và điểm danh học viên."
                />
              }
            />
            <Route path="lich" element={<TrainerLichPage />} />
            <Route path="danh-gia" element={<TrainerDanhGiaPage />} />
            <Route path="tin-nhan" element={<TrainerChatPage />} />
            <Route path="tin-nhan/:nguoiDungId" element={<TrainerChatPage />} />
            <Route path="chat" element={<TrainerChatPage />} />
          </Route>

          {/* 4. Khu vực Lễ tân */}
          <Route
            path="/le-tan"
            element={
              <ProtectedRoute roles={["ROLE_LE_TAN"]}>
                <StaffLayout />
              </ProtectedRoute>
            }
          >
            <Route
              index
              element={
                <RolePlaceholderPage
                  title="Bảng điều khiển Lễ tân"
                  stepCode="LT.1"
                  description="Hỗ trợ học viên đăng ký tại quầy, thu tiền và kiểm tra phòng trống."
                />
              }
            />
            <Route path="hoc-vien" element={<ReceptionHocVienPage />} />
            <Route path="dat-lich" element={<ReceptionDatLichPage />} />
            <Route path="thanh-toan" element={<ReceptionThanhToanPage />} />
            <Route path="lich" element={<ReceptionLichPage />} />
            <Route path="tin-nhan" element={<ReceptionChatPage />} />
            <Route
              path="tin-nhan/:nguoiDungId"
              element={<ReceptionChatPage />}
            />
            <Route path="chat" element={<ReceptionChatPage />} />
          </Route>

          {/* 5. Khu vực Quản trị viên (Admin) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["ROLE_ADMIN"]}>
                <StaffLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate replace to="/admin/thong-ke" />} />
            <Route path="thong-ke" element={<DashboardPage />} />
            <Route path="phong-tap" element={<AdminPhongTapPage />} />
            <Route path="khoa-hoc" element={<AdminKhoaHocPage />} />
            <Route path="nguoi-dung" element={<AdminNguoiDungPage />} />
            <Route path="lop-hoc" element={<AdminLopHocPage />} />
            <Route path="lich" element={<AdminLichPage />} />
            <Route path="thanh-toan" element={<StaffThanhToanPage />} />
            <Route path="email" element={<AdminEmailPage />} />
          </Route>

          {/* 6. Trang lỗi phân quyền & không tìm thấy */}
          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
