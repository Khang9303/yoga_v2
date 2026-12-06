import React, { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Empty,
  Modal,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import axiosClient from "../../api/axiosClient";
import {
  useDangKyLop,
  useDanhSachDangKy,
  useHuyDangKy,
} from "../../hooks/useHocVienDangKy";
import type { DangKyLopResponse } from "../../types/hocVienDangKy";

const { Title, Text } = Typography;

interface LopMoItem {
  lopHocId: number;
  khoaHocId: number;
  tenKhoaHoc: string;
  tenLop: string;
  tenHlv: string;
  tenPhong: string;
  ngayBatDau: string;
  thuTrongTuan: string;
  gioBatDau: string;
  gioKetThuc: string;
  soHocVienToiDa: number;
  conLai?: number;
  giaTien?: number;
}

const formatVnd = (amount?: number): string =>
  `${Number(amount || 0).toLocaleString("vi-VN")} đ`;

const StudentDangKyKhoaHocPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedLopId = searchParams.get("lopHocId");

  const [selectedLop, setSelectedLop] = useState<LopMoItem | null>(null);
  const dangKyMutation = useDangKyLop();
  const huyMutation = useHuyDangKy();

  const {
    data: myRegistrations = [],
    isLoading: loadingMyReg,
    isError: errorMyReg,
    refetch: refetchMyReg,
  } = useDanhSachDangKy();

  const {
    data: openClasses = [],
    isLoading: loadingClasses,
    isError: errorClasses,
  } = useQuery<LopMoItem[]>({
    queryKey: ["hoc-vien-lop-mo-dang-ky"],
    queryFn: async () => {
      const khRes = await axiosClient.get<{
        content?: Array<{
          khoaHocId: number;
          tenKhoaHoc: string;
          giaTien: number;
          loaiKhoaHoc: string;
        }>;
      }>("/api/public/khoa-hoc", {
        params: { page: 0, size: 50, loai: "NHOM" },
      });

      const courses = khRes.data.content ?? [];
      const allClasses: LopMoItem[] = [];

      for (const kh of courses) {
        const detailRes = await axiosClient.get<{
          khoaHocId: number;
          tenKhoaHoc: string;
          giaTien: number;
          lopDangMo?: Array<
            Omit<LopMoItem, "khoaHocId" | "tenKhoaHoc" | "giaTien">
          >;
        }>(`/api/public/khoa-hoc/${kh.khoaHocId}`);

        for (const lop of detailRes.data.lopDangMo ?? []) {
          allClasses.push({
            ...lop,
            khoaHocId: detailRes.data.khoaHocId,
            tenKhoaHoc: detailRes.data.tenKhoaHoc,
            giaTien: detailRes.data.giaTien,
          });
        }
      }
      return allClasses;
    },
  });

  const handleConfirmRegister = async () => {
    if (!selectedLop) return;
    try {
      const created = await dangKyMutation.mutateAsync({
        lopHocId: selectedLop.lopHocId,
      });
      message.success("Đăng ký giữ chỗ thành công (15 phút)");
      setSelectedLop(null);
      navigate(`/hoc-vien/dang-ky/${created.dangKyId}/thanh-toan`);
    } catch (err: unknown) {
      const msg =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: unknown } } }).response
          ?.data?.message === "string"
          ? (err as { response: { data: { message: string } } }).response.data
              .message
          : "Không thể đăng ký lớp học";
      message.error(msg);
    }
  };

  const handleCancelMyReg = async (dangKyId: number) => {
    try {
      await huyMutation.mutateAsync(dangKyId);
      message.success("Đã hủy đơn đăng ký");
    } catch (err: unknown) {
      const msg =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: unknown } } }).response
          ?.data?.message === "string"
          ? (err as { response: { data: { message: string } } }).response.data
              .message
          : "Không thể hủy đơn đăng ký";
      message.error(msg);
    }
  };

  const classColumns: ColumnsType<LopMoItem> = [
    {
      title: "Lớp học",
      dataIndex: "tenLop",
      key: "tenLop",
      render: (val: string, row) => (
        <div>
          <Text strong>{val}</Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {row.tenKhoaHoc}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Lịch & Giờ",
      key: "lich",
      render: (_, row) => (
        <div>
          <div>Khai giảng: {row.ngayBatDau}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Thứ {row.thuTrongTuan} | {row.gioBatDau?.slice(0, 5)} –{" "}
            {row.gioKetThuc?.slice(0, 5)}
          </Text>
        </div>
      ),
    },
    {
      title: "HLV / Phòng",
      key: "hlvPhong",
      render: (_, row) => (
        <div>
          <div>{row.tenHlv}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {row.tenPhong}
          </Text>
        </div>
      ),
    },
    {
      title: "Học phí",
      dataIndex: "giaTien",
      key: "giaTien",
      render: (val?: number) => <Text strong>{formatVnd(val)}</Text>,
    },
    {
      title: "Chỗ trống",
      key: "conLai",
      render: (_, row) => {
        const left = row.conLai ?? row.soHocVienToiDa;
        return (
          <Tag color={left > 0 ? "#3F8F5B" : "#C8453B"}>
            {left > 0 ? `Còn ${left}/${row.soHocVienToiDa} chỗ` : "Hết chỗ"}
          </Tag>
        );
      },
    },
    {
      title: "Thao tác",
      key: "action",
      render: (_, row) => {
        const left = row.conLai ?? row.soHocVienToiDa;
        const isHighlighted = preselectedLopId === String(row.lopHocId);
        return (
          <Button
            type={isHighlighted ? "primary" : "default"}
            disabled={left <= 0}
            onClick={() => setSelectedLop(row)}
          >
            Đăng ký giữ chỗ
          </Button>
        );
      },
    },
  ];

  const myRegColumns: ColumnsType<DangKyLopResponse> = [
    {
      title: "Mã ĐK",
      dataIndex: "dangKyId",
      key: "dangKyId",
      render: (id: number) => `#DK${id}`,
    },
    {
      title: "Lớp / Khóa học",
      key: "ten",
      render: (_, row) => (
        <div>
          <Text strong>{row.tenLop ?? row.tenKhoaHoc}</Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {row.tenKhoaHoc}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Số tiền",
      dataIndex: "soTien",
      key: "soTien",
      render: (val: number) => formatVnd(val),
    },
    {
      title: "Trạng thái đăng ký",
      dataIndex: "trangThaiDangKy",
      key: "trangThaiDangKy",
      render: (st: string) => {
        const color =
          st === "THANH_CONG"
            ? "#3F8F5B"
            : st === "CHO_THANH_TOAN"
              ? "#D89614"
              : "#8A8F98";
        return <Tag color={color}>{st}</Tag>;
      },
    },
    {
      title: "Thanh toán",
      dataIndex: "trangThaiThanhToan",
      key: "trangThaiThanhToan",
      render: (st: string) => <Tag>{st}</Tag>,
    },
    {
      title: "Thao tác",
      key: "actions",
      render: (_, row) => (
        <Space>
          {row.trangThaiDangKy === "CHO_THANH_TOAN" && (
            <>
              <Button
                size="small"
                type="primary"
                onClick={() =>
                  navigate(`/hoc-vien/dang-ky/${row.dangKyId}/thanh-toan`)
                }
              >
                Xem giữ chỗ
              </Button>
              <Button
                size="small"
                danger
                loading={huyMutation.isPending}
                onClick={() => handleCancelMyReg(row.dangKyId)}
              >
                Hủy
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: "16px 20px" }}>
      <Title level={3} style={{ margin: 0, color: "#2B3A36" }}>
        Đăng Ký Lớp Nhóm & Giữ Chỗ
      </Title>
      <Text style={{ color: "#5E6E69" }}>
        Chọn lớp nhóm đang mở đăng ký để giữ chỗ trong 15 phút và quản lý đơn
        đăng ký của bạn
      </Text>

      {errorClasses && (
        <Alert
          type="error"
          showIcon
          style={{ marginTop: 16 }}
          message="Không tải được danh sách lớp đang mở"
        />
      )}

      <Card
        title="Các lớp nhóm đang mở đăng ký"
        style={{ marginTop: 16, borderRadius: 12, borderColor: "#E4E1D8" }}
      >
        <Table<LopMoItem>
          rowKey="lopHocId"
          loading={loadingClasses}
          columns={classColumns}
          dataSource={openClasses}
          pagination={{ pageSize: 8 }}
          locale={{
            emptyText: (
              <Empty description="Hiện chưa có lớp nhóm nào mở đăng ký" />
            ),
          }}
        />
      </Card>

      <Card
        title="Đơn đăng ký của tôi"
        style={{ marginTop: 16, borderRadius: 12, borderColor: "#E4E1D8" }}
      >
        {errorMyReg ? (
          <Alert
            type="error"
            showIcon
            message="Không tải được danh sách đăng ký của bạn"
            action={
              <Button size="small" onClick={() => refetchMyReg()}>
                Thử lại
              </Button>
            }
          />
        ) : (
          <Table<DangKyLopResponse>
            rowKey="dangKyId"
            loading={loadingMyReg}
            columns={myRegColumns}
            dataSource={myRegistrations}
            pagination={{ pageSize: 8 }}
            locale={{
              emptyText: <Empty description="Bạn chưa có đơn đăng ký nào" />,
            }}
          />
        )}
      </Card>

      <Modal
        title="Xác nhận đăng ký & giữ chỗ"
        open={!!selectedLop}
        onCancel={() => setSelectedLop(null)}
        onOk={handleConfirmRegister}
        confirmLoading={dangKyMutation.isPending}
        okText="Xác nhận giữ chỗ (15 phút)"
        cancelText="Hủy"
      >
        {selectedLop && (
          <div>
            <p>
              <strong>Khóa học:</strong> {selectedLop.tenKhoaHoc}
            </p>
            <p>
              <strong>Lớp học:</strong> {selectedLop.tenLop}
            </p>
            <p>
              <strong>Thời gian:</strong> Thứ {selectedLop.thuTrongTuan} (
              {selectedLop.gioBatDau?.slice(0, 5)} –{" "}
              {selectedLop.gioKetThuc?.slice(0, 5)}), khai giảng{" "}
              {selectedLop.ngayBatDau}
            </p>
            <p>
              <strong>Học phí:</strong> {formatVnd(selectedLop.giaTien)}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default StudentDangKyKhoaHocPage;
