import type { ThemeConfig } from "antd";

export const yogaTheme: ThemeConfig = {
  token: {
    colorPrimary: "#3F6B5C",
    colorSuccess: "#3F8F5B",
    colorWarning: "#D89614",
    colorError: "#C8453B",
    colorInfo: "#3A7CA5",
    colorBgLayout: "#F7F5F0",
    colorBgContainer: "#FFFFFF",
    colorTextBase: "#2B3A36",
    colorTextSecondary: "#5E6E69",
    colorBorder: "#E4E1D8",
    borderRadius: 10,
    fontFamily:
      "'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  components: {
    Button: {
      fontWeight: 500,
    },
    Card: {
      borderRadiusLG: 12,
    },
  },
};
