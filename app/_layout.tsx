
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { Colors } from "@/src/theme/color";
import { useThemeStore } from "../src/stores/theme.store";

const queryClient = new QueryClient();

export default function RootLayout() {
  const theme = useThemeStore((state) => state.theme);
  const colors = Colors[theme];

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar
        style={theme === "dark" ? "light" : "dark"}
      />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      />
    </QueryClientProvider>
  );
}