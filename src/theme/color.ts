
export const Colors = {
  dark: {
    background: "#0D0B14",
    surface: "#191522",
    surfaceSecondary: "#231E30",
    primary: "#A855F7",
    primaryLight: "#C084FC",
    text: "#FFFFFF",
    textSecondary: "#A49CAF",
    border: "#30283D",
    tabBar: "#15111E",
    danger: "#F87171",
  },

  light: {
    background: "#F8F6FC",
    surface: "#FFFFFF",
    surfaceSecondary: "#F0EBF7",
    primary: "#9333EA",
    primaryLight: "#A855F7",
    text: "#1B1525",
    textSecondary: "#777080",
    border: "#E7E0ED",
    tabBar: "#FFFFFF",
    danger: "#DC2626",
  },
};

export type ThemeMode = "dark" | "light";

export type ThemeColors = typeof Colors.dark;
