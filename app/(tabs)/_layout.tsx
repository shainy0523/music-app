
import { BottomTabBar, Tabs, type BottomTabBarProps } from "expo-router/tabs";

import {
  Compass,
  House,
  Library,
  Search,
} from "lucide-react-native";

import { Colors } from "@/src/theme/color";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeStore } from "../../src/stores/theme.store";

import MiniPlayer from "../../src/components/player/MiniPlayer";

// Height of the icons and labels, without the phone's bottom navigation space.
const TAB_BAR_CONTENT_HEIGHT = 57;

export default function TabLayout() {
  const theme = useThemeStore((state) => state.theme);
  const colors = Colors[theme];

  // The app draws edge to edge, so the phone's own navigation buttons (the
  // 3-button bar, unlike gesture navigation) sit on top of the screen's bottom
  // edge. Keep the tab bar above them by adding that space to its height.
  const insets = useSafeAreaInsets();
  const bottomSpace = Math.max(insets.bottom, 8);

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
          height: TAB_BAR_CONTENT_HEIGHT + bottomSpace,
          paddingTop: 8,
          paddingBottom: bottomSpace,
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
