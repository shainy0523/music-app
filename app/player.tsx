
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  ChevronDown,
  Heart,
  ListPlus,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from "lucide-react-native";

import { Redirect, useRouter } from "expo-router";

import { Colors } from "@/src/theme/color";
import PlaylistPicker from "../src/components/player/PlaylistPicker";
import { useLibraryStore } from "../src/stores/library.store";
import { usePlayerStore } from "../src/stores/player.store";
import { useThemeStore } from "../src/stores/theme.store";
import Artwork from "../src/components/common/Artwork";
import { useSeekBar } from "../src/hooks/useSeekBar";
import { isExpoGo } from "../src/utils/environment";

const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
};

export default function PlayerScreen() {
  const router = useRouter();

  // On web refresh / deep link there is no history, so back() would be unhandled.
  const handleClose = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const track = usePlayerStore(
    (state) => state.currentTrack
  );

  const isPlaying = usePlayerStore(
    (state) => state.isPlaying
  );

  const togglePlayback = usePlayerStore(
    (state) => state.togglePlayback
  );

  const currentTime = usePlayerStore(
    (state) => state.currentTime
  );

  const duration = usePlayerStore(
    (state) => state.duration
  );

  const seekTo = usePlayerStore(
    (state) => state.seekTo
  );

  const playbackError = usePlayerStore((state) => state.error);

  const playNext = usePlayerStore(
    (state) => state.playNext
  );

  const playPrevious = usePlayerStore(
    (state) => state.playPrevious
  );

  const { trackRef, panHandlers, progress, shownTime } = useSeekBar(
    currentTime,
    duration,
    seekTo
  );

  const theme = useThemeStore((state) => state.theme);
  const colors = Colors[theme];

  const likedTracks = useLibraryStore((state) => state.likedTracks);
  const toggleFavorite = useLibraryStore((state) => state.toggleFavorite);
  const [pickerVisible, setPickerVisible] = useState(false);

  // Nothing is loaded (e.g. the page was refreshed on /player), so there is
  // nothing to show here: go back to the home tab.
  if (!track) {
    return <Redirect href="/" />;
  }

  const isFavorite = likedTracks.some((item) => item.id === track.id);

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      {/* HEADER */}

      <View style={styles.header}>
        <Pressable
          onPress={handleClose}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Close player"
        >
          <ChevronDown color={colors.text} size={28} />
        </Pressable>

        <Text style={[styles.headerTitle, { color: colors.text }]}>
          NOW PLAYING
        </Text>

        <Pressable onPress={() => toggleFavorite(track)} hitSlop={10}>
          <Heart
            color={isFavorite ? colors.primary : colors.text}
            fill={isFavorite ? colors.primary : "transparent"}
            size={23}
          />
        </Pressable>
      </View>

      {/* ALBUM ARTWORK */}

      <View style={styles.artworkContainer}>
        <Artwork uri={track.artwork} style={styles.artwork} />
      </View>

      {/* SONG DETAILS */}

      <View style={styles.songDetails}>
        <View style={{ flex: 1 }}>
          <Text
            style={[styles.title, { color: colors.text }]}
            numberOfLines={1}
          >
            {track.title}
          </Text>

          <Text
            style={[
              styles.artist,
              { color: colors.textSecondary },
            ]}
          >
            {track.artist}
          </Text>

          {track.source === "freetouse" && (
            <Text
              style={{
                color: colors.textSecondary,
                fontSize: 11,
                marginTop: 6,
              }}
            >
              Music from Free To Use · freetouse.com/music
            </Text>
          )}

          {isExpoGo && (
            <Text
              style={{
                color: colors.textSecondary,
                fontSize: 11,
                marginTop: 6,
              }}
            >
              Expo Go stops music when the screen locks. Install the APK build
              to play in the background.
            </Text>
          )}

          {Boolean(playbackError) && (
            <Text style={{ color: "#F87171", fontSize: 12, marginTop: 6 }}>
              Can&apos;t play: {playbackError}
            </Text>
          )}
        </View>

        <Pressable
          onPress={() => setPickerVisible(true)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Add to playlist"
        >
          <ListPlus color={colors.text} size={25} />
        </Pressable>

        <Pressable onPress={() => toggleFavorite(track)} hitSlop={10}>
          <Heart
            color={colors.primary}
            fill={isFavorite ? colors.primary : "transparent"}
            size={25}
          />
        </Pressable>
      </View>

      {/* PROGRESS BAR */}

      <View style={styles.progressSection}>
        {/* Tall touch area so the thin bar is easy to grab and drag. */}
        <View style={styles.progressTouchArea} {...panHandlers}>
          <View
            ref={trackRef}
            style={[
              styles.progressTrack,
              { backgroundColor: colors.border },
            ]}
            pointerEvents="none"
          >
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.primary,
                  width: `${progress * 100}%`,
                },
              ]}
            />
          </View>

          <View
            pointerEvents="none"
            style={[
              styles.progressThumb,
              {
                backgroundColor: colors.primary,
                left: `${progress * 100}%`,
              },
            ]}
          />
        </View>

        <View style={styles.durationRow}>
          <Text style={{ color: colors.textSecondary }}>
            {formatTime(shownTime)}
          </Text>

          <Text style={{ color: colors.textSecondary }}>
            {formatTime(duration)}
          </Text>
        </View>
      </View>


      {/* PLAYBACK CONTROLS */}

      <View style={styles.controls}>
        {/* PREVIOUS SONG */}
        <Pressable
          onPress={playPrevious}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Previous song"
        >
          <SkipBack color={colors.text} size={30} />
        </Pressable>

        {/* PLAY / PAUSE */}
        <Pressable
          style={[
            styles.playButton,
            { backgroundColor: colors.primary },
          ]}
          onPress={togglePlayback}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <Pause color="#FFFFFF" size={30} />
          ) : (
            <Play
              color="#FFFFFF"
              size={30}
              fill="#FFFFFF"
            />
          )}
        </Pressable>

        {/* NEXT SONG */}
        <Pressable
          onPress={playNext}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Next song"
        >
          <SkipForward color={colors.text} size={30} />
        </Pressable>
      </View>


      <PlaylistPicker
        track={track}
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 15,
  },

  headerTitle: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
  },

  artworkContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  artwork: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 22,
  },

  songDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },

  title: {
    fontSize: 23,
    fontWeight: "800",
  },

  artist: {
    fontSize: 15,
    marginTop: 8,
  },

  progressSection: {
    marginTop: 35,
  },

  progressTouchArea: {
    height: 28,
    justifyContent: "center",
  },

  progressThumb: {
    position: "absolute",
    width: 14,
    height: 14,
    borderRadius: 7,
    marginLeft: -7,
    top: 7,
  },

  progressTrack: {
    height: 5,
    borderRadius: 5,
    overflow: "hidden",
  },

  progressFill: {
    height: 5,
    borderRadius: 5,
  },

  durationRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },

  controls: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginTop: 40,
    marginBottom: 50,
  },

  playButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
  },
});