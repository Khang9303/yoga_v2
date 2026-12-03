import { useQuery } from "@tanstack/react-query";
import { publicPhongTapApi } from "../api/publicPhongTapApi";

export const usePublicPhongTapList = () => {
  return useQuery({
    queryKey: ["public-phong-tap-list"],
    queryFn: publicPhongTapApi.getAll,
    staleTime: 5 * 60 * 1000,
  });
};
