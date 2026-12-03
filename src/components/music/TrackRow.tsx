
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { Heart, Pause, Play, X } from "lucide-react-native";
import Svg, { Circle } from "react-native-svg";

import { Colors } from "@/src/theme/color";
import type { Track } from "../../data/music";
import { usePlayerStore } from "../../stores/player.store";
import { useThemeStore } from "../../stores/theme.store";
import Artwork from "../common/Artwork";

interface Props {
  track: Track;
  onPress: () => void;
  isFavorite?: boolean;
  onFavorite?: () => void;
  // Shows an X button that takes the song out of the list.
  onRemove?: () => void;
}

const BUTTON_SIZE = 38;
const RING_WIDTH = 3;
const RADIUS = (BUTTON_SIZE - RING_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function TrackRow({
  track,
  onPress,
  isFavorite = false,
  onFavorite,
  onRemove,
}: Props) {
  const theme = useThemeStore((state) => state.theme);
  const colors = Colors[theme];

  // Is this row the song that is currently loaded in the player?
  const isCurrent = usePlayerStore(
    (state) => state.currentTrack?.id === track.id
  );

  const isPlaying = usePlayerStore(
    (state) => state.currentTrack?.id === track.id && state.isPlaying
  );

  const progress = usePlayerStore((state) =>
    state.currentTrack?.id === track.id && state.duration > 0
      ? Math.min(state.currentTime / state.duration, 1)
      : 0
  );

  const togglePlayback = usePlayerStore((state) => state.togglePlayback);

  return (
    <View style={styles.container}>
      <Pressable style={styles.trackInfo} onPress={onPress}>
        <Artwork uri={track.artwork} style={styles.artwork} />

        <View style={styles.details}>
          <Text
            numberOfLines={1}
            style={[styles.title, { color: colors.text }]}
          >
            {track.title}
          </Text>

          <Text
            numberOfLines={1}
            style={[
              styles.subtitle,
              { color: colors.textSecondary },
            ]}
          >
            {track.artist} · {track.genre}
            {track.source === "itunes" ? " · 30s preview" : ""}
            {track.source === "freetouse" ? " · Full song" : ""}
            {track.source === "device" ? " · On phone" : ""}
          </Text>
        </View>
      </Pressable>

      {onFavorite && (
        <Pressable
          onPress={onFavorite}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={
            isFavorite ? "Remove from favorites" : "Add to favorites"
          }
        >
          <Heart
            size={21}
            color={isFavorite ? colors.primary : colors.textSecondary}
            fill={isFavorite ? colors.primary : "transparent"}
          />
        </Pressable>
      )}

      {onRemove && (
        <Pressable
          onPress={onRemove}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Remove from list"
        >
          <X size={20} color={colors.textSecondary} />
        </Pressable>
      )}

      {/* Play / pause. The current song gets a progress ring around it. */}
      <Pressable
        onPress={isCurrent ? togglePlayback : onPress}
        hitSlop={10}
        style={styles.playButton}
        accessibilityRole="button"
        accessibilityLabel={isPlaying ? "Pause" : "Play"}
      >
        {isCurrent && (
          <Svg
            width={BUTTON_SIZE}
            height={BUTTON_SIZE}
            style={StyleSheet.absoluteFill}
          >
            <Circle
              cx={BUTTON_SIZE / 2}
              cy={BUTTON_SIZE / 2}
              r={RADIUS}
              stroke={colors.border}
              strokeWidth={RING_WIDTH}
              fill="none"
            />
            <Circle
              cx={BUTTON_SIZE / 2}
              cy={BUTTON_SIZE / 2}
              r={RADIUS}
              stroke={colors.primary}
              strokeWidth={RING_WIDTH}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
              // Start the ring at 12 o'clock.
              transform={`rotate(-90 ${BUTTON_SIZE / 2} ${BUTTON_SIZE / 2})`}
            />
          </Svg>
        )}

        {isPlaying ? (
          <Pause size={17} color={colors.primary} fill={colors.primary} />
        ) : (
          <Play size={isCurrent ? 16 : 20} color={colors.primary} fill={colors.primary} />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
    gap: 16,
  },

  playButton: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },

  trackInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minWidth: 0,
  },

  artwork: {
    width: 55,
    height: 55,
    borderRadius: 10,
    backgroundColor: "#292333",
  },

  details: {
    flex: 1,
    minWidth: 0,
  },

  title: {
    fontSize: 14,
    fontWeight: "700",
  },

  subtitle: {
    fontSize: 11,
    marginTop: 5,
  },
});