import { useQuery } from "@tanstack/react-query";
import { publicHlvApi } from "../api/publicHlvApi";

export const usePublicHlvList = () => {
  return useQuery({
    queryKey: ["public-hlv-list"],
    queryFn: publicHlvApi.getAll,
    staleTime: 5 * 60 * 1000,
  });
};

export const usePublicHlvDetail = (hlvId: number) => {
  return useQuery({
    queryKey: ["public-hlv-detail", hlvId],
    queryFn: () => publicHlvApi.getById(hlvId),
    enabled: Number.isFinite(hlvId) && hlvId > 0,
  });
};
