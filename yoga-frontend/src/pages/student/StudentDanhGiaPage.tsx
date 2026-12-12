import React, { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Empty,
  Form,
  Input,
  Modal,
  Rate,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { StarOutlined } from "@ant-design/icons";
import {
  useCreateHocVienDanhGia,
  useHocVienBuoiHocDuDieuKienDanhGia,
  useHocVienDanhGia,
  useHocVienKhoaHocDuDieuKienDanhGia,
} from "../../hooks/useHocVienDanhGia";
import type {
  HocVienBuoiHocDanhGiaItem,
  HocVienDanhGiaItem,
  HocVienKhoaHocDanhGiaItem,
} from "../../types/hocVienDanhGia";

const { Title, Text } = Typography;
const { TextArea } = Input;

type ReviewTarget =
  | { type: "BUOI_HOC"; id: number; title: string; subtitle?: string }
  | { type: "KHOA_HOC"; id: number; title: string; subtitle?: string };

const HINH_THUC_LABEL: Record<string, string> = {
  NHOM: "Lớp nhóm",
  "1ON1": "Cá nhân 1-on-1",
};

const StudentDanhGiaPage: React.FC = () => {
  const [reviewTarget, setReviewTarget] = useState<ReviewTarget | null>(null);
  const [sessionTypeFilter, setSessionTypeFilter] = useState<string>("ALL");
  const [form] = Form.useForm<{ soSao: number; nhanXet?: string }>();

  const {
    data: eligibleSessions = [],
    isLoading: loadingSessions,
    isError: errorSessions,
  } = useHocVienBuoiHocDuDieuKienDanhGia();

  const {
    data: eligibleCourses = [],
    isLoading: loadingCourses,
    isError: errorCourses,
  } = useHocVienKhoaHocDuDieuKienDanhGia();

  const {
    data: myReviews = [],
    isLoading: loadingReviews,
    isError: errorReviews,
  } = useHocVienDanhGia();

  const createReviewMutation = useCreateHocVienDanhGia();

  const filteredSessions = useMemo(() => {
    if (sessionTypeFilter === "ALL") return eligibleSessions;
    return eligibleSessions.filter(
      (item) => item.loaiLich === sessionTypeFilter,
    );
  }, [eligibleSessions, sessionTypeFilter]);

  const reviewByBuoiHocId = useMemo(() => {
    const map = new Map<number, HocVienDanhGiaItem>();
    for (const rev of myReviews) {
      if (rev.buoiHocId != null) {
        map.set(rev.buoiHocId, rev);
      }
    }
    return map;
  }, [myReviews]);

  const reviewByKhoaHocId = useMemo(() => {
    const map = new Map<number, HocVienDanhGiaItem>();
    for (const rev of myReviews) {
      if (rev.khoaHocId != null) {
        map.set(rev.khoaHocId, rev);
      }
    }
    return map;
  }, [myReviews]);

  const openReviewModal = (target: ReviewTarget) => {
    setReviewTarget(target);
    form.setFieldsValue({ soSao: 5, nhanXet: "" });
  };

  const handleSubmitReview = async () => {
    if (!reviewTarget) return;
    try {
      const values = await form.validateFields();
      await createReviewMutation.mutateAsync({
        ...(reviewTarget.type === "BUOI_HOC"
          ? { buoiHocId: reviewTarget.id }
          : { khoaHocId: reviewTarget.id }),
        soSao: values.soSao,
        nhanXet: values.nhanXet,
      });
      message.success("Cảm ơn bạn đã gửi đánh giá!");
      setReviewTarget(null);
      form.resetFields();
    } catch (err: unknown) {
      if ((err as { errorFields?: unknown })?.errorFields) return;
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Không thể gửi đánh giá";
      message.error(msg);
    }
  };

  const sessionColumns: ColumnsType<HocVienBuoiHocDanhGiaItem> = [
    {
      title: "Buổi học & Khung giờ",
      key: "session",
      render: (_, row) => {
        const timeText =
          row.gioBatDau || row.gioKetThuc
            ? ` · ${row.gioBatDau?.slice(0, 5) ?? ""}-${row.gioKetThuc?.slice(0, 5) ?? ""}`
            : "";

        return (
          <div>
            <Space size={6} wrap style={{ marginBottom: 4 }}>
              {row.loaiLich === "1ON1" ? (
                <Tag color="#B87A14">Cá nhân 1-on-1</Tag>
              ) : (
                <Tag color="#5B8E7D">Lớp nhóm</Tag>
              )}
              {row.tenKhoaHoc && <Tag>{row.tenKhoaHoc}</Tag>}
            </Space>
            <div>
              <Text strong>{row.tenBuoiHoc}</Text>
            </div>
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Ngày {row.ngayHoc}
                {timeText}
                {row.tenLop ? ` · Lớp: ${row.tenLop}` : ""}
                {row.tenPhong ? ` · ${row.tenPhong}` : ""}
              </Text>
            </div>
          </div>
        );
      },
    },
    {
      title: "Huấn luyện viên",
      dataIndex: "tenHlv",
      key: "tenHlv",
      width: 185,
      render: (name?: string | null) => name || "—",
    },
    {
      title: "Điểm danh",
      key: "status",
      width: 120,
      render: () => <Tag color="#3F8F5B">Có mặt</Tag>,
    },
    {
      title: "Đánh giá của bạn",
      key: "review",
      width: 270,
      render: (_, row) => {
        const existing = reviewByBuoiHocId.get(row.buoiHocId);
        if (!existing) {
          return <Text type="secondary">Chưa đánh giá</Text>;
        }
        return (
          <div>
            <Space size={6}>
              <Rate disabled value={existing.soSao} style={{ fontSize: 14 }} />
              <Tag color="#3F6B5C">{existing.soSao}/5</Tag>
            </Space>
            {existing.nhanXet && (
              <div style={{ marginTop: 2 }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  “{existing.nhanXet}”
                </Text>
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: "Thao tác",
      key: "action",
      align: "right",
      width: 135,
      render: (_, row) => {
        const existing = reviewByBuoiHocId.get(row.buoiHocId);
        const slotDesc = `${row.ngayHoc}${
          row.gioBatDau
            ? ` (${row.gioBatDau.slice(0, 5)}-${row.gioKetThuc?.slice(0, 5) ?? ""})`
            : ""
        }`;
        return existing ? (
          <Tag color="#8A8F98">Đã gửi</Tag>
        ) : (
          <Button
            type="primary"
            size="small"
            icon={<StarOutlined />}
            onClick={() =>
              openReviewModal({
                type: "BUOI_HOC",
                id: row.buoiHocId,
                title: row.tenBuoiHoc,
                subtitle: `${row.tenKhoaHoc ? `${row.tenKhoaHoc} · ` : ""}${slotDesc}${row.tenHlv ? ` · HLV ${row.tenHlv}` : ""}`,
              })
            }
          >
            Đánh giá
          </Button>
        );
      },
    },
  ];

  const courseColumns: ColumnsType<HocVienKhoaHocDanhGiaItem> = [
    {
      title: "Khóa học / Gói",
      key: "course",
      render: (_, row) => (
        <div>
          <Text strong>{row.tenKhoaHoc}</Text>
          {row.capDo && (
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Cấp độ: {row.capDo}
              </Text>
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Hình thức",
      dataIndex: "hinhThuc",
      key: "hinhThuc",
      width: 150,
      render: (ht?: string | null) =>
        ht ? <Tag color="#5B8E7D">{HINH_THUC_LABEL[ht] ?? ht}</Tag> : "—",
    },
    {
      title: "Số buổi đã học",
      dataIndex: "soBuoiCoMat",
      key: "soBuoiCoMat",
      width: 150,
      render: (count: number) => <Tag color="#3F8F5B">{count} buổi Có mặt</Tag>,
    },
    {
      title: "Đánh giá của bạn",
      key: "review",
      width: 270,
      render: (_, row) => {
        const existing = reviewByKhoaHocId.get(row.khoaHocId);
        if (!existing) {
          return <Text type="secondary">Chưa đánh giá</Text>;
        }
        return (
          <div>
            <Space size={6}>
              <Rate disabled value={existing.soSao} style={{ fontSize: 14 }} />
              <Tag color="#3F6B5C">{existing.soSao}/5</Tag>
            </Space>
            {existing.nhanXet && (
              <div style={{ marginTop: 2 }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  “{existing.nhanXet}”
                </Text>
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: "Thao tác",
      key: "action",
      align: "right",
      width: 135,
      render: (_, row) => {
        const existing = reviewByKhoaHocId.get(row.khoaHocId);
        return existing ? (
          <Tag color="#8A8F98">Đã gửi</Tag>
        ) : (
          <Button
            type="primary"
            size="small"
            icon={<StarOutlined />}
            onClick={() =>
              openReviewModal({
                type: "KHOA_HOC",
                id: row.khoaHocId,
                title: row.tenKhoaHoc,
                subtitle: `${row.hinhThuc ? `${HINH_THUC_LABEL[row.hinhThuc] ?? row.hinhThuc} · ` : ""}${row.soBuoiCoMat} buổi Có mặt`,
              })
            }
          >
            Đánh giá
          </Button>
        );
      },
    },
  ];

  return (
    <div style={{ padding: "8px 4px" }}>
      <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
        Đánh Giá Buổi Học & Khóa Học
      </Title>
      <Text style={{ color: "#5E6E69" }}>
        Bạn có thể đánh giá riêng từng buổi đã học (kể cả từng ca 1-on-1) hoặc
        đánh giá tổng thể cả khóa/gói sau khi được điểm danh Có mặt
      </Text>

      <Card style={{ marginTop: 14, borderRadius: 12, borderColor: "#E4E1D8" }}>
        {errorSessions || errorCourses || errorReviews ? (
          <Alert
            type="error"
            showIcon
            message="Không tải được danh sách buổi học / khóa học đủ điều kiện đánh giá"
          />
        ) : (
          <Tabs
            items={[
              {
                key: "buoi-hoc",
                label: `Theo từng buổi học (${eligibleSessions.length})`,
                children: (
                  <>
                    <Space style={{ marginBottom: 12 }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Loại buổi học:
                      </Text>
                      <Select
                        size="small"
                        style={{ width: 170 }}
                        value={sessionTypeFilter}
                        onChange={(val) => setSessionTypeFilter(val)}
                        options={[
                          { value: "ALL", label: "Tất cả buổi học" },
                          { value: "1ON1", label: "Cá nhân 1-on-1" },
                          { value: "NHOM", label: "Lớp nhóm" },
                        ]}
                      />
                    </Space>

                    <Table<HocVienBuoiHocDanhGiaItem>
                      rowKey="diemDanhId"
                      loading={loadingSessions || loadingReviews}
                      columns={sessionColumns}
                      dataSource={filteredSessions}
                      scroll={{ x: 820 }}
                      pagination={{ pageSize: 10 }}
                      locale={{
                        emptyText: (
                          <Empty description="Bạn chưa có buổi học nào được điểm danh Có mặt để đánh giá" />
                        ),
                      }}
                    />
                  </>
                ),
              },
              {
                key: "khoa-hoc",
                label: `Theo khóa / gói học (${eligibleCourses.length})`,
                children: (
                  <Table<HocVienKhoaHocDanhGiaItem>
                    rowKey="khoaHocId"
                    loading={loadingCourses || loadingReviews}
                    columns={courseColumns}
                    dataSource={eligibleCourses}
                    scroll={{ x: 760 }}
                    pagination={{ pageSize: 10 }}
                    locale={{
                      emptyText: (
                        <Empty description="Bạn chưa có khóa học nào có buổi điểm danh Có mặt để đánh giá" />
                      ),
                    }}
                  />
                ),
              },
            ]}
          />
        )}
      </Card>

      <Modal
        title={
          reviewTarget
            ? `Đánh giá ${reviewTarget.type === "BUOI_HOC" ? "buổi học" : "khóa / gói"} — ${reviewTarget.title}`
            : "Gửi đánh giá"
        }
        open={!!reviewTarget}
        onCancel={() => setReviewTarget(null)}
        onOk={handleSubmitReview}
        okText="Gửi đánh giá"
        cancelText="Hủy"
        confirmLoading={createReviewMutation.isPending}
      >
        {reviewTarget?.subtitle && (
          <div style={{ marginTop: 4, marginBottom: 8 }}>
            <Text type="secondary" style={{ fontSize: 13 }}>
              {reviewTarget.subtitle}
            </Text>
          </div>
        )}

        <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
          <Form.Item
            name="soSao"
            label="Mức độ hài lòng (1 đến 5 sao)"
            rules={[{ required: true, message: "Vui lòng chọn số sao" }]}
          >
            <Rate />
          </Form.Item>

          <Form.Item name="nhanXet" label="Nhận xét chi tiết">
            <TextArea
              rows={4}
              maxLength={2000}
              showCount
              placeholder="Chia sẻ trải nghiệm tập luyện, chất lượng hướng dẫn và không gian tập..."
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default StudentDanhGiaPage;
