
import { BottomTabBar, Tabs, type BottomTabBarProps } from "expo-router/tabs";

import {
  Compass,
  House,
  Library,
  Search,
} from "lucide-react-native";

import { Colors } from "@/src/theme/color";
import { View } from "react-native";
import { useThemeStore } from "../../src/stores/theme.store";

import MiniPlayer from "../../src/components/player/MiniPlayer";

export default function TabLayout() {
  const theme = useThemeStore((state) => state.theme);
  const colors = Colors[theme];

  return (
    <Tabs
      tabBar={(props: BottomTabBarProps) => (
        <View>
          <MiniPlayer />
          <BottomTabBar {...props} />
        </View>
      )}
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,

        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          height: 65,
          paddingTop: 8,
          paddingBottom: 8,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <House color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="search"
        options={{
          title: "Search",
          tabBarIcon: ({ color, size }) => (
            <Search color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          title: "Explore",
          tabBarIcon: ({ color, size }) => (
            <Compass color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="library"
        options={{
          title: "Library",
          tabBarIcon: ({ color, size }) => (
            <Library color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
