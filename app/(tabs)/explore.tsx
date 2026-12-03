
import { useState } from "react";

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { categories } from "../../src/data/music";
import {
  useExploreTracks,
  useFullSongs,
} from "../../src/hooks/useMusicCatalog";
import { industries } from "../../src/services/music/itunes.service";

import TrackRow from "../../src/components/music/TrackRow";

import { Colors } from "@/src/theme/color";
import { useLibraryStore } from "../../src/stores/library.store";
import { usePlayerStore } from "../../src/stores/player.store";
import { useThemeStore } from "../../src/stores/theme.store";

export default function ExploreScreen() {
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [selectedIndustry, setSelectedIndustry] = useState("All");
  // "full" = full-length songs (Free To Use); "film" = real film / hit songs
  // as 30-second previews (iTunes).
  const [source, setSource] = useState<"full" | "film">("full");

  const theme = useThemeStore((state) => state.theme);
  const colors = Colors[theme];

  const setCurrentTrack = usePlayerStore(
    (state) => state.setCurrentTrack
  );

  const likedTracks = useLibraryStore(
    (state) => state.likedTracks
  );

  const toggleFavorite = useLibraryStore(
    (state) => state.toggleFavorite
  );

  // Only the chosen source is fetched.
  const film = useExploreTracks(
    selectedIndustry,
    selectedGenre,
    source === "film"
  );
  const full = useFullSongs(selectedGenre, source === "full");

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = source === "full" ? full : film;

  const filteredTracks = data ?? [];

  const renderFilters = (
    items: string[],
    selected: string,
    onSelect: (value: string) => void
  ) => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
    >
      {items.map((item) => {
        const active = selected === item;

        return (
          <Pressable
            key={item}
            onPress={() => onSelect(item)}
            style={[
              styles.chip,
              {
                backgroundColor: active
                  ? colors.primary
                  : colors.surface,
              },
            ]}
          >
            <Text
              style={{
                color: active ? "#FFFFFF" : colors.textSecondary,
                fontWeight: "700",
                fontSize: 12,
              }}
            >
              {item}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
      edges={["top"]}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={[styles.heading, { color: colors.text }]}>
          Explore
        </Text>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Discover music that matches your mood.
        </Text>

        {/* SOURCE */}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Music Source
          </Text>

          {renderFilters(
            ["Full songs", "Film songs (30s previews)"],
            source === "full" ? "Full songs" : "Film songs (30s previews)",
            (value) => setSource(value === "Full songs" ? "full" : "film")
          )}
        </View>

        {/* GENRES */}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Browse by Genre
          </Text>

          {renderFilters(
            categories,
            selectedGenre,
            setSelectedGenre
          )}
        </View>

        {/* INDUSTRIES (film songs only) */}

        {source === "film" && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Browse by Industry
            </Text>

            {renderFilters(
              industries.map((item) => item.label),
              selectedIndustry,
              setSelectedIndustry
            )}
          </View>
        )}

        {/* RESULTS */}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Discover Tracks ({filteredTracks.length})
          </Text>

          {isLoading && (
            <Text style={{ color: colors.textSecondary }}>
              Loading tracks...
            </Text>
          )}

          {isError && (
            <View>
              <Text style={{ color: colors.textSecondary }}>
                Could not load tracks
                {error instanceof Error ? ` (${error.message})` : ""}.
              </Text>

              <Pressable
                onPress={() => refetch()}
                style={[
                  styles.retryButton,
                  { backgroundColor: colors.primary },
                ]}
              >
                <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>
                  Try again
                </Text>
              </Pressable>
            </View>
          )}

          {!isLoading && !isError && filteredTracks.length > 0 ? (
            filteredTracks.map((track) => (
              <TrackRow
                key={track.id}
                track={track}
                onPress={() => setCurrentTrack(track, filteredTracks)}
                isFavorite={likedTracks.some(
                  (item) => item.id === track.id
                )}
                onFavorite={() => toggleFavorite(track)}
              />
            ))
          ) : (
            !isLoading &&
            !isError && (
              <Text style={{ color: colors.textSecondary }}>
                No songs found for these filters.
              </Text>
            )
          )}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  retryButton: {
    alignSelf: "flex-start",
    marginTop: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },

  container: {
    flex: 1,
    paddingHorizontal: 20,
  },

  heading: {
    fontSize: 29,
    fontWeight: "900",
    marginTop: 18,
  },

  subtitle: {
    fontSize: 14,
    marginTop: 7,
  },

  section: {
    marginTop: 30,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 16,
  },

  chip: {
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 22,
    marginRight: 10,
  },
});