import { Redirect, useLocalSearchParams, useRouter } from "expo-router";

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { ChevronLeft } from "lucide-react-native";

import TrackRow from "../src/components/music/TrackRow";
import MiniPlayer from "../src/components/player/MiniPlayer";
import { useTrendingTracks } from "../src/hooks/useMusicCatalog";
import { useLibraryStore } from "../src/stores/library.store";
import { usePlayerStore } from "../src/stores/player.store";
import { useThemeStore } from "../src/stores/theme.store";

import { Colors } from "@/src/theme/color";

type Section = "recent" | "trending";

export default function SeeAllScreen() {
  const router = useRouter();
  const { type } = useLocalSearchParams<{ type?: string }>();

  const theme = useThemeStore((state) => state.theme);
  const colors = Colors[theme];

  const setCurrentTrack = usePlayerStore(
    (state) => state.setCurrentTrack
  );

  const likedTracks = useLibraryStore((state) => state.likedTracks);
  const recentlyPlayed = useLibraryStore((state) => state.recentlyPlayed);
  const toggleFavorite = useLibraryStore((state) => state.toggleFavorite);
  const removeRecentlyPlayed = useLibraryStore(
    (state) => state.removeRecentlyPlayed
  );

  const {
    data: trendingTracks = [],
    isLoading,
    isError,
  } = useTrendingTracks();

  if (type !== "recent" && type !== "trending") {
    return <Redirect href="/" />;
  }

  const section: Section = type;

  const title =
    section === "recent" ? "Recently Played" : "Trending Now";

  const tracks = section === "recent" ? recentlyPlayed : trendingTracks;

  const handleBack = () => {
    // On web refresh / deep link there is no history to go back to.
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.header}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <ChevronLeft color={colors.text} size={28} />
        </Pressable>

        <Text style={[styles.title, { color: colors.text }]}>
          {title}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {section === "trending" && isLoading && (
          <Text style={{ color: colors.textSecondary }}>
            Loading trending tracks...
          </Text>
        )}

        {section === "trending" && isError && (
          <Text style={{ color: colors.textSecondary }}>
            Could not load trending tracks. Check your connection and try again.
          </Text>
        )}

        {section === "recent" && tracks.length === 0 && (
          <Text style={{ color: colors.textSecondary }}>
            Songs you play will show up here.
          </Text>
        )}

        {tracks.map((track) => (
          <TrackRow
            key={track.id}
            track={track}
            onPress={() => setCurrentTrack(track, tracks)}
            isFavorite={likedTracks.some(
              (item) => item.id === track.id
            )}
            onFavorite={() => toggleFavorite(track)}
            onRemove={
              section === "recent"
                ? () => removeRecentlyPlayed(track.id)
                : undefined
            }
          />
        ))}
      </ScrollView>

      <MiniPlayer />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    marginBottom: 20,
  },

  backButton: {
    marginLeft: -6,
  },

  title: {
    fontSize: 22,
    fontWeight: "800",
  },

  content: {
    paddingBottom: 40,
  },
});
