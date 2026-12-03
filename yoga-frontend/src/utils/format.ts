export function formatCurrencyVnd(amount: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

export function formatDateVi(isoDate: string): string {
  if (!isoDate) return "";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatTimeShort(timeStr: string): string {
  if (!timeStr) return "";
  return timeStr.slice(0, 5);
}

export function formatThuTrongTuan(thuStr: string): string {
  if (!thuStr) return "";
  const mapped = thuStr
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((code) => (code === "8" || code === "1" ? "CN" : `T${code}`));
  return mapped.join(", ");
}
