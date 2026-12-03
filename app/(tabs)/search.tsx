
import { useEffect, useState } from "react";

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Search, X } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import TrackRow from "../../src/components/music/TrackRow";
import { useSearchTracks } from "../../src/hooks/useMusicCatalog";

import { Colors } from "@/src/theme/color";
import { useLibraryStore } from "../../src/stores/library.store";
import { usePlayerStore } from "../../src/stores/player.store";
import { useThemeStore } from "../../src/stores/theme.store";

export default function SearchScreen() {
  const [query, setQuery] = useState("");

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

  // Wait until the user stops typing before hitting the APIs.
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 400);
    return () => clearTimeout(timer);
  }, [query]);

  const {
    data: filteredTracks = [],
    isFetching,
    isError,
  } = useSearchTracks(debouncedQuery);

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
      edges={["top"]}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.heading, { color: colors.text }]}>
          Search
        </Text>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Find your favorite music.
        </Text>

        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface },
          ]}
        >
          <Search color={colors.textSecondary} size={21} />

          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Songs, artists, genres..."
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { color: colors.text }]}
            returnKeyType="search"
          />

          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")}>
              <X color={colors.textSecondary} size={20} />
            </Pressable>
          )}
        </View>

        {!query.trim() ? (
          <View style={styles.emptyState}>
            <Search size={42} color={colors.primary} />

            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              What are you looking for?
            </Text>

            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              Search songs, artists and genres.
            </Text>
          </View>
        ) : (
          <View style={styles.results}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Search Results ({filteredTracks.length})
            </Text>

            {isFetching && (
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                Searching...
              </Text>
            )}

            {isError && (
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                Search failed. Check your connection and try again.
              </Text>
            )}

            {filteredTracks.length > 0 ? (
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
              !isFetching &&
              !isError && (
                <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                  No matching songs found.
                </Text>
              )
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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

  searchBox: {
    height: 54,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    gap: 12,
    marginTop: 25,
  },

  input: {
    flex: 1,
    fontSize: 14,
  },

  emptyState: {
    alignItems: "center",
    marginTop: 100,
    gap: 14,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
  },

  emptySubtitle: {
    fontSize: 13,
  },

  results: {
    marginTop: 30,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
  },
});