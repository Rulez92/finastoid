import type { ThemeConfig } from "antd";

// One antd theme for the whole admin. Antd's color algorithm needs real
// hex values, so these mirror the aff-* tokens in globals.css:
//   green-950 #031807 · green-900 #0a210c · green-800 #183110
//   gold-600 #ac834e · gold-500 #c1a576 · gold-400 #e6c399 · gold-300 #f1cc9c
//   ivory #faf6ef · border #e4d9c5 · muted #6f675c
// If you change a token in globals.css, change it here too.

export const adminAntdTheme: ThemeConfig = {
  token: {
    colorPrimary: "#0a210c",
    colorPrimaryHover: "#183110",
    colorPrimaryActive: "#031807",
    colorInfo: "#0a210c",
    colorSuccess: "#234d2a",
    colorWarning: "#ac834e",
    colorError: "#A3342B",
    colorLink: "#7A5526",
    colorLinkHover: "#0a210c",

      colorText: "#2a332a", // body text: neutral dark, not the brand green
    colorTextHeading: "#0a210c", // headings keep the brand green
    colorTextSecondary: "#6f675c",
    colorTextDescription: "#6f675c",
    colorTextPlaceholder: "#a39a8b",

    colorBorder: "#e4d9c5",
    colorBorderSecondary: "#efe6d6",
    colorBgLayout: "#faf6ef",
    colorFillAlter: "#faf6ef",

    borderRadius: 12,
    borderRadiusSM: 8,
    borderRadiusLG: 16,
    fontFamily: "inherit",
    controlOutline: "rgba(172, 131, 78, 0.18)",
    controlOutlineWidth: 3,
  },
  components: {
    Button: {
      primaryColor: "#f1cc9c", // gold text on the green primary button
      defaultHoverBorderColor: "#c1a576",
      defaultHoverColor: "#0a210c",
      fontWeight: 500,
    },
    Input: {
      hoverBorderColor: "#c1a576",
      activeBorderColor: "#ac834e",
      activeShadow: "0 0 0 3px rgba(172, 131, 78, 0.18)",
    },
    InputNumber: {
      hoverBorderColor: "#c1a576",
      activeBorderColor: "#ac834e",
      activeShadow: "0 0 0 3px rgba(172, 131, 78, 0.18)",
    },
    Select: {
      hoverBorderColor: "#c1a576",
      activeBorderColor: "#ac834e",
      activeOutlineColor: "rgba(172, 131, 78, 0.18)",
      optionSelectedBg: "rgba(10, 33, 12, 0.08)",
      optionSelectedColor: "#0a210c",
      optionActiveBg: "#faf6ef",
    },
    DatePicker: {
      hoverBorderColor: "#c1a576",
      activeBorderColor: "#ac834e",
      activeShadow: "0 0 0 3px rgba(172, 131, 78, 0.18)",
    },
    Segmented: {
      trackBg: "#faf6ef",
      itemSelectedBg: "#0a210c",
      itemSelectedColor: "#f1cc9c",
      itemHoverBg: "rgba(172, 131, 78, 0.12)",
      itemHoverColor: "#0a210c",
    },
    Table: {
      headerBg: "#faf6ef",
      headerColor: "#6f675c",
      headerSplitColor: "transparent",
      borderColor: "#e4d9c5",
      rowHoverBg: "#faf6ef",
      cellPaddingBlock: 14,
    },
    Card: {
      headerBg: "#faf6ef",
      colorBorderSecondary: "#e4d9c5",
      borderRadiusLG: 16,
    },
    Drawer: {
      colorBgElevated: "#ffffff",
    },
    Switch: {
      colorPrimary: "#0a210c",
      colorPrimaryHover: "#183110",
    },
    Upload: {
      colorFillAlter: "#faf6ef",
    },
    Tag: {
      defaultBg: "#faf6ef",
      defaultColor: "#6f675c",
    },
  },
};