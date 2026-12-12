import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createHlvAttendance,
  updateHlvAttendance,
} from "../api/hlvDiemDanhApi";
import type { HlvDiemDanhPayload } from "../types/hlvLichDay";

export const useSaveHlvAttendance = (buoiHocId: number | undefined) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      payload,
      isUpdate,
    }: {
      payload: HlvDiemDanhPayload;
      isUpdate: boolean;
    }) => {
      if (!buoiHocId) {
        throw new Error("Thiếu mã buổi học");
      }
      return isUpdate
        ? updateHlvAttendance(buoiHocId, payload)
        : createHlvAttendance(buoiHocId, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hlv-lich-day"] });
    },
  });
};
