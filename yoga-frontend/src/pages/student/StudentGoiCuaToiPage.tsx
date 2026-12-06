import React, { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Empty,
  Modal,
  Progress,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { EyeOutlined, ReloadOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import {
  useHocVienDiemDanh,
  useHocVienGoiTap,
} from "../../hooks/useHocVienLichGoi";
import type {
  HocVienDiemDanhItemResponse,
  HocVienGoiTapResponse,
} from "../../types/hocVienLichGoi";

const { Title, Text } = Typography;

const formatVnd = (amount: number): string =>
  `${Number(amount || 0).toLocaleString("vi-VN")} đ`;

const StudentGoiCuaToiPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedPkg, setSelectedPkg] = useState<HocVienGoiTapResponse | null>(
    null,
  );
  const [selectedAtt, setSelectedAtt] =
    useState<HocVienDiemDanhItemResponse | null>(null);

  const {
    data: packages = [],
    isLoading: loadingPkg,
    isError: errorPkg,
    refetch: refetchPkg,
  } = useHocVienGoiTap();

  const {
    data: attendance = [],
    isLoading: loadingAtt,
    isError: errorAtt,
    refetch: refetchAtt,
  } = useHocVienDiemDanh();

  const packageColumns: ColumnsType<HocVienGoiTapResponse> = [
    {
      title: "Gói / Khóa học",
      key: "goi",
      render: (_, row) => (
        <div>
          <Text strong style={{ color: "#3F6B5C" }}>
            {row.tenKhoaHoc}
          </Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {row.tenLop} •{" "}
              {row.loaiKhoaHoc === "1ON1" ? "1-on-1" : "Lớp nhóm"}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Tiến độ buổi tập",
      key: "tiendo",
      render: (_, row) => {
        const pct =
          row.soBuoiToiDa > 0
            ? Math.min(
                100,
                Math.round((row.soBuoiDaDung / row.soBuoiToiDa) * 100),
              )
            : 0;
        return (
          <div style={{ minWidth: 160 }}>
            <Text strong style={{ color: "#3F6B5C" }}>
              Còn {row.soBuoiConLai}/{row.soBuoiToiDa} buổi
            </Text>
            <Progress percent={pct} size="small" strokeColor="#3F6B5C" />
          </div>
        );
      },
    },
    {
      title: "Học phí",
      dataIndex: "giaTien",
      key: "giaTien",
      render: (val: number) => formatVnd(val),
    },
    {
      title: "Hạn sử dụng",
      dataIndex: "ngayHetHan",
      key: "ngayHetHan",
      render: (val: string | null) => val ?? "Không giới hạn",
    },
    {
      title: "Trạng thái",
      dataIndex: "trangThaiDangKy",
      key: "trangThaiDangKy",
      render: (st: string) => (
        <Tag color={st === "THANH_CONG" ? "#3F8F5B" : "#D89614"}>{st}</Tag>
      ),
    },
    {
      title: "Chi tiết",
      key: "detail",
      align: "right",
      render: (_, row) => (
        <Button
          size="small"
          icon={<EyeOutlined />}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedPkg(row);
          }}
        >
          Xem
        </Button>
      ),
    },
  ];

  const attendanceColumns: ColumnsType<HocVienDiemDanhItemResponse> = [
    {
      title: "Ngày & Giờ buổi học",
      key: "ngayGio",
      render: (_, row) => (
        <div>
          <Text strong>{row.ngayHoc}</Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {row.gioBatDau?.slice(0, 5)} – {row.gioKetThuc?.slice(0, 5)}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Lớp / Khóa học",
      key: "lop",
      render: (_, row) => (
        <div>
          <Text strong style={{ color: "#3F6B5C" }}>
            {row.tenLop}
          </Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {row.tenKhoaHoc} • HLV: {row.tenHlv}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Điểm danh",
      dataIndex: "trangThaiDiemDanh",
      key: "trangThaiDiemDanh",
      render: (st: string) => {
        const color =
          st === "CO_MAT" ? "#3F8F5B" : st === "DI_TRE" ? "#D89614" : "#C8453B";
        return <Tag color={color}>{st}</Tag>;
      },
    },
    {
      title: "Ghi chú",
      dataIndex: "ghiChu",
      key: "ghiChu",
      render: (val: string | null) => val ?? "—",
    },
    {
      title: "Chi tiết",
      key: "detail",
      align: "right",
      render: (_, row) => (
        <Button
          size="small"
          icon={<EyeOutlined />}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedAtt(row);
          }}
        >
          Xem
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: "8px 4px" }}>
      <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
        Gói Tập Của Tôi & Lịch Sử Điểm Danh
      </Title>
      <Text style={{ color: "#5E6E69" }}>
        Nhấn vào từng dòng để xem chi tiết gói tập, thông tin khóa học và ghi
        chú điểm danh
      </Text>

      <Card
        title="Danh sách gói tập"
        extra={
          <Button icon={<ReloadOutlined />} onClick={() => refetchPkg()}>
            Làm mới
          </Button>
        }
        style={{ marginTop: 16, borderRadius: 12, borderColor: "#E4E1D8" }}
      >
        {errorPkg ? (
          <Alert
            type="error"
            showIcon
            message="Không tải được danh sách gói tập"
          />
        ) : (
          <Table<HocVienGoiTapResponse>
            rowKey="dangKyId"
            loading={loadingPkg}
            columns={packageColumns}
            dataSource={packages}
            pagination={{ pageSize: 8 }}
            onRow={(record) => ({
              onClick: () => setSelectedPkg(record),
              style: { cursor: "pointer" },
            })}
            locale={{
              emptyText: (
                <Empty description="Bạn chưa có gói tập nào được kích hoạt" />
              ),
            }}
          />
        )}
      </Card>

      <Card
        title="Lịch sử điểm danh"
        extra={
          <Button icon={<ReloadOutlined />} onClick={() => refetchAtt()}>
            Làm mới
          </Button>
        }
        style={{ marginTop: 16, borderRadius: 12, borderColor: "#E4E1D8" }}
      >
        {errorAtt ? (
          <Alert
            type="error"
            showIcon
            message="Không tải được lịch sử điểm danh"
          />
        ) : (
          <Table<HocVienDiemDanhItemResponse>
            rowKey="diemDanhId"
            loading={loadingAtt}
            columns={attendanceColumns}
            dataSource={attendance}
            pagination={{ pageSize: 10 }}
            onRow={(record) => ({
              onClick: () => setSelectedAtt(record),
              style: { cursor: "pointer" },
            })}
            locale={{
              emptyText: <Empty description="Chưa có dữ liệu điểm danh" />,
            }}
          />
        )}
      </Card>

      {/* Modal chi tiết gói tập */}
      <Modal
        title={`Chi Tiết Gói Tập (#DK${selectedPkg?.dangKyId ?? ""})`}
        open={!!selectedPkg}
        onCancel={() => setSelectedPkg(null)}
        footer={[
          selectedPkg && (
            <Button
              key="course"
              onClick={() => {
                const id = selectedPkg.khoaHocId;
                setSelectedPkg(null);
                navigate(`/khoa-hoc/${id}`);
              }}
            >
              Xem trang khóa học
            </Button>
          ),
          <Button
            key="close"
            type="primary"
            onClick={() => setSelectedPkg(null)}
          >
            Đóng
          </Button>,
        ]}
      >
        {selectedPkg && (
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="Khóa học">
              <Text strong>{selectedPkg.tenKhoaHoc}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Hình thức">
              <Tag
                color={
                  selectedPkg.loaiKhoaHoc === "1ON1" ? "#D9885B" : "#5B8E7D"
                }
              >
                {selectedPkg.loaiKhoaHoc === "1ON1"
                  ? "Khóa học 1-on-1"
                  : "Lớp nhóm"}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Lớp tham gia">
              {selectedPkg.tenLop}
            </Descriptions.Item>
            <Descriptions.Item label="Học phí">
              <Text strong style={{ color: "#3F6B5C" }}>
                {formatVnd(selectedPkg.giaTien)}
              </Text>
            </Descriptions.Item>
            <Descriptions.Item label="Số buổi đã dùng / Tổng số buổi">
              {selectedPkg.soBuoiDaDung} / {selectedPkg.soBuoiToiDa} buổi (Còn{" "}
              <Text strong style={{ color: "#3F6B5C" }}>
                {selectedPkg.soBuoiConLai} buổi
              </Text>
              )
            </Descriptions.Item>
            <Descriptions.Item label="Ngày đăng ký">
              {selectedPkg.ngayDangKy}
            </Descriptions.Item>
            <Descriptions.Item label="Hạn sử dụng">
              {selectedPkg.ngayHetHan ?? "Không giới hạn"}
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái thanh toán">
              <Tag color="#3F8F5B">{selectedPkg.trangThaiThanhToan}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái đăng ký">
              <Tag color="#3F8F5B">{selectedPkg.trangThaiDangKy}</Tag>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      {/* Modal chi tiết điểm danh */}
      <Modal
        title="Chi Tiết Điểm Danh Buổi Học"
        open={!!selectedAtt}
        onCancel={() => setSelectedAtt(null)}
        footer={[
          <Button
            key="close"
            type="primary"
            onClick={() => setSelectedAtt(null)}
          >
            Đóng
          </Button>,
        ]}
      >
        {selectedAtt && (
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="Khóa học">
              <Text strong>{selectedAtt.tenKhoaHoc}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Lớp / Tên buổi">
              {selectedAtt.tenLop}
            </Descriptions.Item>
            <Descriptions.Item label="Huấn luyện viên">
              {selectedAtt.tenHlv}
            </Descriptions.Item>
            <Descriptions.Item label="Ngày học">
              {selectedAtt.ngayHoc}
            </Descriptions.Item>
            <Descriptions.Item label="Khung giờ">
              {selectedAtt.gioBatDau?.slice(0, 5)} –{" "}
              {selectedAtt.gioKetThuc?.slice(0, 5)}
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái điểm danh">
              <Tag
                color={
                  selectedAtt.trangThaiDiemDanh === "CO_MAT"
                    ? "#3F8F5B"
                    : selectedAtt.trangThaiDiemDanh === "DI_TRE"
                      ? "#D89614"
                      : "#C8453B"
                }
              >
                {selectedAtt.trangThaiDiemDanh}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Thời gian điểm danh">
              {selectedAtt.thoiGianDiemDanh}
            </Descriptions.Item>
            <Descriptions.Item label="Ghi chú từ HLV">
              {selectedAtt.ghiChu ?? "Không có ghi chú"}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default StudentGoiCuaToiPage;
