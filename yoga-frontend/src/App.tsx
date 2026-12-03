import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import RolePlaceholderPage from "./components/RolePlaceholderPage";
import PublicLayout from "./layouts/PublicLayout";
import StaffLayout from "./layouts/StaffLayout";
import StudentLayout from "./layouts/StudentLayout";
import TrainerLayout from "./layouts/TrainerLayout";
import CoursesPage from "./pages/public/CoursesPage";
import ForbiddenPage from "./pages/public/ForbiddenPage";
import LoginPage from "./pages/public/LoginPage";
import NotFoundPage from "./pages/public/NotFoundPage";
import RegisterPage from "./pages/public/RegisterPage";
import ProtectedRoute from "./routes/ProtectedRoute";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* 1. Khu vực công khai (Khách vãng lai) */}
          <Route element={<PublicLayout />}>
            <Route
              path="/"
              element={
                <RolePlaceholderPage
                  title="Trang chủ Phòng tập Serenity Yoga"
                  stepCode="KH.6"
                  description="Chào mừng bạn đến với hệ thống quản lý phòng tập Yoga. Vui lòng chọn Khóa học, Huấn luyện viên hoặc Phòng tập trên thanh menu."
                />
              }
            />
            <Route path="/khoa-hoc" element={<CoursesPage />} />
            <Route
              path="/khoa-hoc/:id"
              element={
                <RolePlaceholderPage
                  title="Chi tiết Khóa học & Các lớp đang mở"
                  stepCode="KH.3"
                  description="Trang chi tiết thông tin khóa học, số chỗ còn lại của từng lớp và nút chuyển hướng đăng ký sẽ được triển khai ở bước KH.3."
                />
              }
            />
            <Route
              path="/hlv"
              element={
                <RolePlaceholderPage
                  title="Đội ngũ Huấn luyện viên"
                  stepCode="KH.4"
                  description="Danh sách hồ sơ chuyên môn của các huấn luyện viên sẽ được triển khai ở bước KH.4."
                />
              }
            />
            <Route
              path="/phong-tap"
              element={
                <RolePlaceholderPage
                  title="Hệ thống Phòng tập"
                  stepCode="KH.5"
                  description="Thông tin sức chứa và trang thiết bị các phòng tập sẽ được triển khai ở bước KH.5."
                />
              }
            />
            <Route path="/dang-nhap" element={<LoginPage />} />
            <Route path="/dang-ky" element={<RegisterPage />} />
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
              path="lich"
              element={
                <RolePlaceholderPage
                  title="Thời khóa biểu của tôi"
                  stepCode="HV.5"
                  description="Hiển thị lịch tập dạng Calendar sẽ được triển khai ở bước HV.5."
                />
              }
            />
            <Route
              path="goi-cua-toi"
              element={
                <RolePlaceholderPage
                  title="Gói tập của tôi"
                  stepCode="HV.5"
                  description="Xem số buổi còn lại, hạn dùng gói và lịch sử điểm danh."
                />
              }
            />
            <Route
              path="dat-lich-1on1"
              element={
                <RolePlaceholderPage
                  title="Đặt lịch tập 1-on-1"
                  stepCode="HV.6"
                  description="Chọn HLV, ngày và khung giờ rảnh để đặt lịch 1-on-1."
                />
              }
            />
            <Route
              path="hoa-don"
              element={
                <RolePlaceholderPage
                  title="Giao dịch & Hóa đơn"
                  stepCode="HV.3"
                  description="Tra cứu trạng thái thanh toán và hóa đơn điện tử."
                />
              }
            />
            <Route
              path="ho-so"
              element={
                <RolePlaceholderPage
                  title="Hồ sơ cá nhân & Tiền sử sức khỏe"
                  stepCode="HV.1"
                  description="Cập nhật thông tin cá nhân, tiền sử bệnh lý và quyền chia sẻ cho HLV."
                />
              }
            />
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
            <Route
              path="lich"
              element={
                <RolePlaceholderPage
                  title="Lịch dạy & Điểm danh"
                  stepCode="HL.1 – HL.4"
                  description="Thời khóa biểu giảng dạy, xem hồ sơ sức khỏe được chia sẻ và điểm danh."
                />
              }
            />
            <Route
              path="danh-gia"
              element={
                <RolePlaceholderPage
                  title="Đánh giá từ học viên"
                  stepCode="HL.5"
                  description="Xem điểm đánh giá trung bình và nhận xét từng buổi dạy."
                />
              }
            />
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
            <Route
              path="hoc-vien"
              element={
                <RolePlaceholderPage
                  title="Tra cứu & Tạo tài khoản học viên"
                  stepCode="LT.1 – LT.2"
                  description="Tìm kiếm học viên, kiểm tra số buổi còn lại và tạo tài khoản mới tại quầy."
                />
              }
            />
            <Route
              path="dat-lich"
              element={
                <RolePlaceholderPage
                  title="Đặt lịch tại quầy"
                  stepCode="LT.3"
                  description="Đăng ký lớp nhóm hoặc đặt ca 1-on-1 hộ học viên."
                />
              }
            />
            <Route
              path="thanh-toan"
              element={
                <RolePlaceholderPage
                  title="Thu tiền & Xác nhận chuyển khoản"
                  stepCode="LT.4"
                  description="Thu tiền mặt hoặc xác nhận giao dịch QR chuyển khoản và xuất hóa đơn."
                />
              }
            />
            <Route
              path="lich"
              element={
                <RolePlaceholderPage
                  title="Lịch & Tra cứu phòng trống"
                  stepCode="LT.5"
                  description="Xem lịch tập toàn phòng tập và kiểm tra phòng trống theo khung giờ."
                />
              }
            />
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
            <Route
              index
              element={
                <RolePlaceholderPage
                  title="Bảng điều khiển Quản trị viên"
                  stepCode="AD"
                  description="Quản lý danh mục, nhân sự, lớp học, thanh toán và thống kê doanh thu."
                />
              }
            />
            <Route
              path="phong-tap"
              element={
                <RolePlaceholderPage
                  title="Quản lý Phòng tập"
                  stepCode="AD.1"
                  description="Thêm, sửa và chuyển trạng thái bảo trì phòng tập."
                />
              }
            />
            <Route
              path="khoa-hoc"
              element={
                <RolePlaceholderPage
                  title="Quản lý Khóa học / Gói tập"
                  stepCode="AD.2"
                  description="Quản lý gói lớp nhóm và gói 1-on-1."
                />
              }
            />
            <Route
              path="nguoi-dung"
              element={
                <RolePlaceholderPage
                  title="Quản lý Người dùng & Nhân sự"
                  stepCode="AD.3 – AD.4"
                  description="Tạo tài khoản HLV/Lễ tân, khóa/mở khóa tài khoản và cấu hình giờ làm việc HLV."
                />
              }
            />
            <Route
              path="lop-hoc"
              element={
                <RolePlaceholderPage
                  title="Mở lớp nhóm & Tự động sinh lịch"
                  stepCode="AD.5"
                  description="Tạo đợt khai giảng lớp nhóm và tự động sinh danh sách buổi học."
                />
              }
            />
            <Route
              path="lich"
              element={
                <RolePlaceholderPage
                  title="Lịch toàn phòng tập"
                  stepCode="AD.6"
                  description="Theo dõi toàn bộ ca nhóm và 1-on-1 trên FullCalendar."
                />
              }
            />
            <Route
              path="thanh-toan"
              element={
                <RolePlaceholderPage
                  title="Xác nhận Thanh toán & Hóa đơn"
                  stepCode="HV.3"
                  description="Duyệt giao dịch chuyển khoản QR và quản lý hóa đơn."
                />
              }
            />
            <Route
              path="email"
              element={
                <RolePlaceholderPage
                  title="Nhật ký gửi Email"
                  stepCode="AD.9"
                  description="Theo dõi trạng thái gửi email thông báo và nhắc lịch."
                />
              }
            />
          </Route>

          {/* 6. Trang lỗi phân quyền & không tìm thấy */}
          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
