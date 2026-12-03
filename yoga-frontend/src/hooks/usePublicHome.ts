import { useQuery } from "@tanstack/react-query";
import { publicHomeApi } from "../api/publicHomeApi";

export const usePublicHomeOverview = () => {
  return useQuery({
    queryKey: ["public-home-overview"],
    queryFn: publicHomeApi.getOverview,
    staleTime: 5 * 60 * 1000,
  });
};
