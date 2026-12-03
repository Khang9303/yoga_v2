import { Button, Card, Result } from "antd";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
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
          status="404"
          title="404 – Không tìm thấy trang"
          subTitle="Đường dẫn bạn truy cập không tồn tại hoặc đã bị thay đổi."
          extra={
            <Link to="/">
              <Button type="primary">Về Trang chủ</Button>
            </Link>
          }
        />
      </Card>
    </div>
  );
}
