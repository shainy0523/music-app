import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Colors } from "@/src/theme/color";
import { useThemeStore } from "../src/stores/theme.store";

export default function NotFoundScreen() {
  const theme = useThemeStore((state) => state.theme);
  const colors = Colors[theme];

  return (
    <>
      <Stack.Screen options={{ title: "Oops!" }} />

      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}>
          This screen doesn&apos;t exist.
        </Text>

        <Link href="/" style={styles.link}>
          <Text style={{ color: colors.primary, fontSize: 14 }}>
            Go to home screen
          </Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
});
