
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import {
    Heart,
    Pause,
    Play,
    SkipForward,
} from "lucide-react-native";

import { useRouter } from "expo-router";

import { Colors } from "@/src/theme/color";
import { useLibraryStore } from "../../stores/library.store";
import { usePlayerStore } from "../../stores/player.store";
import { useThemeStore } from "../../stores/theme.store";
import Artwork from "../common/Artwork";

export default function MiniPlayer() {
  const router = useRouter();

  const currentTrack = usePlayerStore(
    (state) => state.currentTrack
  );

  const isPlaying = usePlayerStore(
    (state) => state.isPlaying
  );

  const togglePlayback = usePlayerStore(
    (state) => state.togglePlayback
  );

  const playNext = usePlayerStore((state) => state.playNext);
  const playbackError = usePlayerStore((state) => state.error);

  const toggleFavorite = useLibraryStore((state) => state.toggleFavorite);
  const currentId = currentTrack?.id;
  const isFavorite = useLibraryStore((state) =>
    state.likedTracks.some((item) => item.id === currentId)
  );

  const theme = useThemeStore((state) => state.theme);
  const colors = Colors[theme];

  if (!currentTrack) return null;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <Pressable
        style={styles.trackInfo}
        onPress={() => router.push("/player")}
      >
        <Artwork uri={currentTrack.artwork} style={styles.artwork} />

        <View style={styles.details}>
          <Text
            numberOfLines={1}
            style={[styles.title, { color: colors.text }]}
          >
            {currentTrack.title}
          </Text>

          <Text
            numberOfLines={1}
            style={[
              styles.artist,
              { color: colors.textSecondary },
            ]}
          >
            {playbackError
              ? `Can't play: ${playbackError}`
              : currentTrack.artist}
          </Text>
        </View>
      </Pressable>

      <View style={styles.controls}>
        <Pressable
          onPress={() => toggleFavorite(currentTrack)}
          style={styles.controlButton}
          accessibilityRole="button"
          accessibilityLabel={
            isFavorite ? "Remove from favorites" : "Add to favorites"
          }
        >
          <Heart
            size={18}
            color={isFavorite ? colors.primary : colors.textSecondary}
            fill={isFavorite ? colors.primary : "transparent"}
          />
        </Pressable>

        <Pressable
          onPress={togglePlayback}
          style={styles.controlButton}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <Pause color={colors.primary} size={21} fill={colors.primary} />
          ) : (
            <Play color={colors.primary} size={21} fill={colors.primary} />
          )}
        </Pressable>

        <Pressable
          onPress={playNext}
          style={styles.controlButton}
          accessibilityRole="button"
          accessibilityLabel="Next song"
        >
          <SkipForward
            color={colors.text}
            size={19}
            fill={colors.text}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 70,
    marginHorizontal: 12,
    marginBottom: 8,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  trackInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    minWidth: 0,
  },

  artwork: {
    width: 48,
    height: 48,
    borderRadius: 9,
  },

  details: {
    flex: 1,
    minWidth: 0,
  },

  title: {
    fontSize: 13,
    fontWeight: "700",
  },

  artist: {
    fontSize: 11,
    marginTop: 4,
  },

  controls: {
    flexDirection: "row",
    alignItems: "center",
  },

  controlButton: {
    width: 36,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});