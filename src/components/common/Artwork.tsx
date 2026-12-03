import { useState } from "react";

import { Image, View, type ImageStyle, type StyleProp } from "react-native";

import { Music } from "lucide-react-native";

import { Colors } from "@/src/theme/color";
import { useThemeStore } from "../../stores/theme.store";

interface Props {
  uri: string;
  style: StyleProp<ImageStyle>;
}

// Track artwork that shows a placeholder when the image fails to load
// (e.g. the image server is down or the phone is offline).
export default function Artwork({ uri, style }: Props) {
  const theme = useThemeStore((state) => state.theme);
  const colors = Colors[theme];

  // Remember which image failed, so a different track gets a fresh attempt.
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const failed = failedUri === uri;

  // Songs from the phone often have no cover art (empty uri).
  if (failed || !uri) {
    return (
      <View
        style={[
          style as object,
          {
            backgroundColor: colors.surfaceSecondary,
            alignItems: "center",
            justifyContent: "center",
          },
        ]}
      >
        <Music color={colors.textSecondary} size={28} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={style}
      onError={() => setFailedUri(uri)}
    />
  );
}
