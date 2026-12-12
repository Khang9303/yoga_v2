import { useQuery } from "@tanstack/react-query";
import {
  fetchSharedHealthProfiles,
  fetchStudentHealthProfileForHlv,
} from "../api/hlvHoSoSucKhoeApi";

export const useHlvSharedHealthProfiles = () =>
  useQuery({
    queryKey: ["hlv-shared-health-profiles"],
    queryFn: fetchSharedHealthProfiles,
  });

export const useHlvStudentHealthProfile = (hocVienId: number | null) =>
  useQuery({
    queryKey: ["hlv-student-health-profile", hocVienId],
    queryFn: () => fetchStudentHealthProfileForHlv(hocVienId!),
    enabled: typeof hocVienId === "number" && hocVienId > 0,
  });
