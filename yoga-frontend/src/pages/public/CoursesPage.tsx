import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Card,
  Col,
  Empty,
  Flex,
  Input,
  Pagination,
  Row,
  Segmented,
  Skeleton,
  Typography,
} from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";
import { publicApi } from "../../api/publicApi";
import CourseCard from "../../components/CourseCard";

const { Title, Text } = Typography;

export default function CoursesPage() {
  const [searchText, setSearchText] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");
  const [loaiFilter, setLoaiFilter] = useState<string>("");
  const [page, setPage] = useState<number>(0);
  const pageSize = 9;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(searchText.trim());
      setPage(0);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchText]);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["public-khoa-hoc", debouncedKeyword, loaiFilter, page, pageSize],
    queryFn: () =>
      publicApi.getKhoaHoc({
        keyword: debouncedKeyword || undefined,
        loai: loaiFilter || undefined,
        page,
        size: pageSize,
      }),
  });

  const handleLoaiChange = (val: string | number) => {
    setLoaiFilter(String(val));
    setPage(0);
  };

  return (
    <Flex vertical gap="large">
      <div>
        <Title level={2} style={{ color: "#3F6B5C", marginBottom: 4 }}>
          Danh sách Khóa học & Gói tập
        </Title>
        <Text type="secondary">
          Lựa chọn lớp nhóm năng động theo lịch cố định hoặc gói tập 1-on-1 cá
          nhân hóa theo khung giờ rảnh của bạn.
        </Text>
      </div>

      <Card style={{ borderColor: "#E4E1D8" }}>
        <Flex justify="space-between" align="center" wrap="wrap" gap="middle">
          <Input
            allowClear
            size="large"
            prefix={<SearchOutlined style={{ color: "#5E6E69" }} />}
            placeholder="Tìm kiếm theo tên khóa học (ví dụ: Hatha, Vinyasa, Trị liệu)..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ maxWidth: 420, width: "100%" }}
          />

          <Segmented
            size="large"
            value={loaiFilter}
            onChange={handleLoaiChange}
            options={[
              { label: "Tất cả gói", value: "" },
              { label: "Lớp nhóm", value: "NHOM" },
              { label: "Yoga 1-on-1", value: "1ON1" },
            ]}
          />
        </Flex>
      </Card>

      {isLoading && (
        <Row gutter={[20, 20]}>
          {[1, 2, 3].map((item) => (
            <Col key={item} xs={24} md={12} lg={8}>
              <Card>
                <Skeleton active paragraph={{ rows: 4 }} />
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Không thể tải danh sách khóa học"
          description={
            error instanceof Error
              ? error.message
              : "Vui lòng thử tải lại trang."
          }
        />
      )}

      {!isLoading && !isError && data && data.content.length === 0 && (
        <Card style={{ padding: "32px 0", borderColor: "#E4E1D8" }}>
          <Empty description="Không tìm thấy khóa học nào phù hợp với từ khóa hoặc bộ lọc hiện tại" />
        </Card>
      )}

      {!isLoading && !isError && data && data.content.length > 0 && (
        <>
          <Row gutter={[20, 20]}>
            {data.content.map((course) => (
              <Col key={course.khoaHocId} xs={24} md={12} lg={8}>
                <CourseCard course={course} />
              </Col>
            ))}
          </Row>

          <Flex justify="center" style={{ marginTop: 8 }}>
            <Pagination
              current={data.number + 1}
              pageSize={data.size}
              total={data.totalElements}
              onChange={(nextPage) => setPage(nextPage - 1)}
              showSizeChanger={false}
            />
          </Flex>
        </>
      )}
    </Flex>
  );
}
