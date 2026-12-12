import React, { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Input,
  Rate,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  ClearOutlined,
  ReloadOutlined,
  SearchOutlined,
  StarFilled,
} from "@ant-design/icons";
import { useHlvDanhGia } from "../../hooks/useHlvDanhGia";
import type { HlvDanhGiaItem } from "../../types/hlvDanhGia";

const { Title, Text } = Typography;

const SAO_LABEL: Record<number, string> = {
  5: "Rất hài lòng",
  4: "Hài lòng",
  3: "Bình thường",
  2: "Chưa hài lòng",
  1: "Rất tệ",
};

const LOAI_KHOA_HOC_LABEL: Record<string, string> = {
  NHOM: "Gói lớp nhóm",
  "1ON1": "Gói 1-on-1",
};

interface DanhGiaRowDisplay extends HlvDanhGiaItem {
  rowKey: string;
  slotHienThi: string | null;
}

const formatShortDate = (raw?: string | null) => {
  if (!raw) return null;
  return raw.slice(0, 10);
};

const TrainerDanhGiaPage: React.FC = () => {
  const [soSaoFilter, setSoSaoFilter] = useState<number | undefined>(undefined);
  const [loaiFilter, setLoaiFilter] = useState<string>("ALL");
  const [keyword, setKeyword] = useState<string>("");

  const { data, isLoading, isError, refetch } = useHlvDanhGia(soSaoFilter);

  const rawItems = data?.danhSach ?? [];

  const expandedRows = useMemo<DanhGiaRowDisplay[]>(() => {
    const result: DanhGiaRowDisplay[] = [];

    for (const item of rawItems) {
      const kindCode = item.loaiKhoaHoc || item.loaiLich;
      const sessionDate = formatShortDate(item.ngayHoc);
      const singleSlot = sessionDate
        ? `${sessionDate}${
            item.gioBatDau || item.gioKetThuc
              ? ` (${item.gioBatDau?.slice(0, 5) ?? ""}-${
                  item.gioKetThuc?.slice(0, 5) ?? ""
                })`
              : ""
          }`
        : null;

      const slots = item.chiTietCacBuoiHoc
        ? item.chiTietCacBuoiHoc
            .split(", ")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      // Với lịch/gói 1-on-1 có nhiều buổi/khung giờ khác nhau -> tách riêng mỗi khung giờ ra 1 hàng
      if (kindCode === "1ON1" && slots.length > 1) {
        slots.forEach((slot, idx) => {
          result.push({
            ...item,
            rowKey: `${item.danhGiaId}-slot-${idx}`,
            slotHienThi: slot,
            soBuoiDaThamGia: 1,
          });
        });
      } else {
        result.push({
          ...item,
          rowKey: `${item.danhGiaId}-main`,
          slotHienThi: slots[0] ?? singleSlot,
        });
      }
    }

    return result;
  }, [rawItems]);

  const filteredItems = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return expandedRows.filter((item) => {
      const effectiveKind = item.loaiKhoaHoc || item.loaiLich;

      if (loaiFilter === "KHOA_HOC" && item.loaiDanhGia !== "KHOA_HOC") {
        return false;
      }
      if (loaiFilter === "NHOM" && effectiveKind !== "NHOM") {
        return false;
      }
      if (loaiFilter === "1ON1" && effectiveKind !== "1ON1") {
        return false;
      }

      if (!q) return true;
      const haystack = [
        item.tenHocVien,
        item.emailHocVien,
        item.soDienThoaiHocVien,
        item.tenKhoaHoc,
        item.tenBuoiHoc,
        item.tenLop,
        item.slotHienThi,
        item.chiTietCacBuoiHoc,
        item.nhanXet,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [expandedRows, loaiFilter, keyword]);

  const starBreakdown = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const item of rawItems) {
      if (counts[item.soSao] !== undefined) {
        counts[item.soSao] += 1;
      }
    }
    return counts;
  }, [rawItems]);

  const columns: ColumnsType<DanhGiaRowDisplay> = [
    {
      title: "Học viên",
      key: "hocVien",
      width: 205,
      render: (_, row) => (
        <div>
          <Text strong>{row.tenHocVien || "Học viên"}</Text>
          {row.emailHocVien && (
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {row.emailHocVien}
              </Text>
            </div>
          )}
          {row.soDienThoaiHocVien && (
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                SĐT: {row.soDienThoaiHocVien}
              </Text>
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Khóa / Gói & Khung giờ đã điểm danh (Có mặt)",
      key: "courseAndSlot",
      render: (_, row) => {
        const isCourseReview = row.loaiDanhGia === "KHOA_HOC";
        const kindCode = row.loaiKhoaHoc || row.loaiLich;

        return (
          <div>
            <Space size={6} wrap style={{ marginBottom: 4 }}>
              {isCourseReview ? (
                <Tag color="#3F6B5C">Đánh giá Khóa / Gói</Tag>
              ) : (
                <Tag color="#3F8F5B">Đánh giá Buổi học</Tag>
              )}
              {kindCode && (
                <Tag color={kindCode === "1ON1" ? "#B87A14" : "default"}>
                  {LOAI_KHOA_HOC_LABEL[kindCode] ?? kindCode}
                </Tag>
              )}
              {row.soBuoiDaThamGia != null && (
                <Tag color="#3F8F5B">{row.soBuoiDaThamGia} buổi Có mặt</Tag>
              )}
            </Space>

            <div>
              <Text strong>
                {row.tenKhoaHoc ||
                  row.tenBuoiHoc ||
                  (row.khoaHocId != null
                    ? `Khóa / Gói #${row.khoaHocId}`
                    : `Buổi học #${row.buoiHocId ?? ""}`)}
              </Text>
            </div>

            {row.tenLop && (
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Lớp: {row.tenLop}
                </Text>
              </div>
            )}

            {row.slotHienThi && (
              <div style={{ marginTop: 4 }}>
                <Text style={{ fontSize: 12, color: "#2B3A36" }}>
                  Ngày & khung giờ học:{" "}
                </Text>
                <Tag style={{ margin: 0, fontSize: 12 }}>{row.slotHienThi}</Tag>
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: "Mức đánh giá",
      dataIndex: "soSao",
      key: "soSao",
      width: 200,
      render: (stars: number) => (
        <div>
          <Space size={6}>
            <Rate disabled value={stars} style={{ fontSize: 14 }} />
            <Tag
              color={
                stars >= 4 ? "#3F8F5B" : stars === 3 ? "#D89614" : "#CF1322"
              }
            >
              {stars}/5
            </Tag>
          </Space>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {SAO_LABEL[stars] || ""}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Nhận xét",
      dataIndex: "nhanXet",
      key: "nhanXet",
      render: (comment: string | null) =>
        comment ? (
          <Text>“{comment}”</Text>
        ) : (
          <Text type="secondary">Không có nhận xét</Text>
        ),
    },
    {
      title: "Thời gian gửi",
      dataIndex: "ngayDanhGia",
      key: "ngayDanhGia",
      width: 165,
      render: (dt: string | null) =>
        dt ? (
          <Text>{dt.replace("T", " ").slice(0, 16)}</Text>
        ) : (
          <Text type="secondary">—</Text>
        ),
    },
  ];

  return (
    <div style={{ padding: "8px 4px" }}>
      <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
        Đánh Giá Từ Học Viên
      </Title>
      <Text style={{ color: "#5E6E69" }}>
        Tách riêng từng khung giờ học 1-on-1 và lọc chính xác theo loại gói /
        lịch
      </Text>

      <Row gutter={[12, 12]} style={{ marginTop: 14 }}>
        <Col xs={24} sm={8}>
          <Card
            size="small"
            style={{ borderRadius: 10, borderColor: "#E4E1D8" }}
          >
            <Statistic
              title="Điểm đánh giá trung bình"
              value={data?.diemTrungBinh ?? 0}
              suffix="/ 5.0"
              prefix={<StarFilled style={{ color: "#D89614" }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card
            size="small"
            style={{ borderRadius: 10, borderColor: "#E4E1D8" }}
          >
            <Statistic
              title="Tổng số lượt đánh giá"
              value={data?.tongSoDanhGia ?? 0}
              valueStyle={{ color: "#3F6B5C" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card
            size="small"
            style={{ borderRadius: 10, borderColor: "#E4E1D8" }}
          >
            <Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 6 }}
            >
              Phân bổ theo mức sao
            </Text>
            <Space size={[6, 6]} wrap>
              {[5, 4, 3, 2, 1].map((star) => (
                <Tag
                  key={star}
                  color={soSaoFilter === star ? "#3F6B5C" : "default"}
                  style={{ cursor: "pointer", margin: 0 }}
                  onClick={() =>
                    setSoSaoFilter((prev) => (prev === star ? undefined : star))
                  }
                >
                  {star}★: {starBreakdown[star]}
                </Tag>
              ))}
            </Space>
          </Card>
        </Col>
      </Row>

      <Card style={{ marginTop: 14, borderRadius: 12, borderColor: "#E4E1D8" }}>
        <Space wrap align="end" style={{ marginBottom: 16 }}>
          <div>
            <Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 4 }}
            >
              Tìm kiếm
            </Text>
            <Input
              allowClear
              placeholder="Tên học viên, tên khóa/gói, ngày/giờ học, nhận xét..."
              prefix={<SearchOutlined />}
              style={{ width: 260 }}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>

          <div>
            <Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 4 }}
            >
              Loại khóa / lịch
            </Text>
            <Select
              style={{ width: 175 }}
              value={loaiFilter}
              onChange={(val) => setLoaiFilter(val)}
              options={[
                { value: "ALL", label: "Tất cả" },
                { value: "1ON1", label: "1-on-1" },
                { value: "NHOM", label: "Lớp nhóm" },
                { value: "KHOA_HOC", label: "Đánh giá khóa / gói" },
              ]}
            />
          </div>

          <div>
            <Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 4 }}
            >
              Lọc theo số sao
            </Text>
            <Select
              allowClear
              placeholder="Tất cả mức sao"
              style={{ width: 165 }}
              value={soSaoFilter}
              onChange={(val) => setSoSaoFilter(val)}
              options={[
                { value: 5, label: "5 sao — Rất hài lòng" },
                { value: 4, label: "4 sao — Hài lòng" },
                { value: 3, label: "3 sao — Bình thường" },
                { value: 2, label: "2 sao — Chưa hài lòng" },
                { value: 1, label: "1 sao — Rất tệ" },
              ]}
            />
          </div>

          <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
            Làm mới
          </Button>
          <Button
            icon={<ClearOutlined />}
            onClick={() => {
              setSoSaoFilter(undefined);
              setLoaiFilter("ALL");
              setKeyword("");
              refetch();
            }}
          >
            Đặt lại
          </Button>
        </Space>

        {isError ? (
          <Alert
            type="error"
            showIcon
            message="Không tải được danh sách đánh giá của huấn luyện viên"
          />
        ) : (
          <Table<DanhGiaRowDisplay>
            rowKey="rowKey"
            loading={isLoading}
            columns={columns}
            dataSource={filteredItems}
            scroll={{ x: 980 }}
            pagination={{ pageSize: 10, showSizeChanger: true }}
            locale={{
              emptyText: (
                <Empty description="Không có đánh giá nào khớp với bộ lọc hiện tại" />
              ),
            }}
          />
        )}
      </Card>
    </div>
  );
};

export default TrainerDanhGiaPage;
