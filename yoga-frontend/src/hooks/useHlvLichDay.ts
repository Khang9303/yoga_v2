import { useQuery } from "@tanstack/react-query";
import { fetchHlvLichDay } from "../api/hlvLichDayApi";
import type { HlvLichDayQueryParams } from "../types/hlvLichDay";

export const useHlvLichDay = (params: HlvLichDayQueryParams) =>
  useQuery({
    queryKey: ["hlv-lich-day", params],
    queryFn: () => fetchHlvLichDay(params),
  });
