import React from "react";
import {
  Alert,
  Button,
  Descriptions,
  Modal,
  Skeleton,
  Tag,
  Typography,
} from "antd";
import { useHlvStudentHealthProfile } from "../../hooks/useHlvHoSoSucKhoe";

const { Text } = Typography;

interface TrainerHealthProfileModalProps {
  hocVienId: number | null;
  tenHocVien?: string | null;
  onClose: () => void;
}

const TrainerHealthProfileModal: React.FC<TrainerHealthProfileModalProps> = ({
  hocVienId,
  tenHocVien,
  onClose,
}) => {
  const { data, isLoading, isError } = useHlvStudentHealthProfile(hocVienId);

  return (
    <Modal
      title={
        tenHocVien
          ? `Hồ sơ sức khỏe — ${tenHocVien}`
          : "Hồ sơ sức khỏe học viên"
      }
      open={hocVienId !== null}
      onCancel={onClose}
      width={620}
      footer={[
        <Button key="close" type="primary" onClick={onClose}>
          Đóng
        </Button>,
      ]}
    >
      {isLoading ? (
        <Skeleton active paragraph={{ rows: 5 }} />
      ) : isError ? (
        <Alert
          type="error"
          showIcon
          message="Không thể tải hồ sơ sức khỏe của học viên"
        />
      ) : !data ? null : !data.duocChiaSe ? (
        <Alert
          type="warning"
          showIcon
          message={
            data.thongDiep ||
            "Học viên chưa chia sẻ hồ sơ sức khỏe cho huấn luyện viên"
          }
        />
      ) : (
        <Descriptions bordered column={1} size="small">
          <Descriptions.Item label="Trạng thái chia sẻ">
            <Tag color="#3F8F5B">Đã bật chia sẻ</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Học viên">
            <Text strong>{data.hoTen}</Text> ({data.email})
          </Descriptions.Item>
          <Descriptions.Item label="Chiều cao / Cân nặng">
            {data.chieuCaoCm ? `${data.chieuCaoCm} cm` : "—"} /{" "}
            {data.canNangKg ? `${data.canNangKg} kg` : "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Tình trạng sức khỏe">
            {data.tinhTrangSucKhoe || "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Chấn thương / Lưu ý tập luyện">
            <Text strong style={{ color: "#C8453B" }}>
              {data.chanThuongLuuY || "Không có ghi nhận"}
            </Text>
          </Descriptions.Item>
          <Descriptions.Item label="Mục tiêu tập luyện">
            {data.mucTieuTapLuyen || "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Cập nhật lần cuối">
            {data.ngayCapNhat || "—"}
          </Descriptions.Item>
        </Descriptions>
      )}
    </Modal>
  );
};

export default TrainerHealthProfileModal;
