
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  ChevronRight,
  Moon,
  Search,
  Sun,
  WifiOff,
} from "lucide-react-native";
import { usePlayerStore } from "../../src/stores/player.store";

import { useThemeStore } from "../../src/stores/theme.store";

import { categories } from "@/src/data/music";
import { useTrendingTracks } from "@/src/hooks/useMusicCatalog";
import { useIsOffline } from "../../src/hooks/useIsOffline";
import { useLibraryStore } from "../../src/stores/library.store";
import { Colors } from "@/src/theme/color";
import FeaturedBanner from "../../src/components/home/FeaturedBanner";
import TrackCard from "../../src/components/music/TrackCard";

// Greeting that matches the current time of day.
const getGreeting = (): string => {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) return "Good morning!";
  if (hour >= 12 && hour < 17) return "Good afternoon!";
  if (hour >= 17 && hour < 21) return "Good evening!";
  return "Good night!";
};

const matchesCategory = (genre: string, category: string) =>
  category === "All" ||
  genre.toLowerCase().includes(category.toLowerCase());

export default function HomeScreen() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState("All");

  // No internet: show a banner, and open the songs stored on the phone once.
  const isOffline = useIsOffline();
  const openedOfflineScreen = useRef(false);

  useEffect(() => {
    if (isOffline && !openedOfflineScreen.current) {
      openedOfflineScreen.current = true;
      router.push("/device");
    }
  }, [isOffline, router]);

  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  const colors = Colors[theme];

  const styles = useMemo(() => createStyles(colors), [colors]);

  const setCurrentTrack = usePlayerStore(
    (state) => state.setCurrentTrack
  );

  // Songs the user really played (saved on the phone), newest first.
  const recentlyPlayed = useLibraryStore((state) => state.recentlyPlayed);
  const clearRecentlyPlayed = useLibraryStore(
    (state) => state.clearRecentlyPlayed
  );

  const {
    data: trendingTracks = [],
    isLoading,
    isError,
  } = useTrendingTracks();

  // Filter the home lists by the selected category chip. Genres are matched
  // loosely because iTunes uses names like "Hip-Hop/Rap" or "R&B/Soul".
  const recentTracks = useMemo(
    () =>
      recentlyPlayed
        .filter((track) => matchesCategory(track.genre, selectedCategory))
        .slice(0, 10),
    [recentlyPlayed, selectedCategory]
  );

  const filteredTrending = useMemo(
    () =>
      trendingTracks.filter((track) =>
        matchesCategory(track.genre, selectedCategory)
      ),
    [trendingTracks, selectedCategory]
  );

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: 10 }
        ]}
      >
        {/* OFFLINE NOTICE */}

        {isOffline && (
          <Pressable
            onPress={() => router.push("/device")}
            style={styles.offlineBanner}
          >
            <WifiOff color="#FFFFFF" size={18} />

            <View style={{ flex: 1 }}>
              <Text style={styles.offlineTitle}>You&apos;re offline</Text>
              <Text style={styles.offlineText}>
                Tap to play the songs saved on your phone.
              </Text>
            </View>

            <ChevronRight color="#FFFFFF" size={18} />
          </Pressable>
        )}

        {/* HEADER */}

        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>TUNELY</Text>
            <Text style={styles.tagline}>
              Feel every beat.
            </Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              style={styles.iconButton}
              onPress={toggleTheme}
              accessibilityRole="button"
              accessibilityLabel="Switch light and dark theme"
            >
              {theme === "dark" ? (
                <Sun color={colors.primary} size={21} />
              ) : (
                <Moon color={colors.primary} size={21} />
              )}
            </Pressable>
          </View>
        </View>

        {/* GREETING */}

        <View style={styles.greeting}>
          <Text style={styles.greetingTitle}>
            {getGreeting()}
          </Text>

          <Text style={styles.greetingSubtitle}>
            What would you like to listen to?
          </Text>
        </View>

        {/* SEARCH SHORTCUT */}

        <Pressable
          style={styles.searchBar}
          onPress={() => router.push("/search")}
          accessibilityRole="button"
          accessibilityLabel="Search songs"
        >
          <Search color={colors.textSecondary} size={20} />

          <Text style={styles.searchPlaceholder}>
            Search songs, artists, albums...
          </Text>
        </Pressable>

        {/* FEATURED */}

        <FeaturedBanner />

        {/* CATEGORIES */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Browse Categories
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {categories.map((category) => {
              const active = selectedCategory === category;

              return (
                <Pressable
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  style={[
                    styles.category,
                    active && styles.activeCategory,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      active && styles.activeCategoryText,
                    ]}
                  >
                    {category}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* RECENTLY PLAYED */}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Recently Played
            </Text>

            <View style={styles.sectionActions}>
              {recentlyPlayed.length > 0 && (
                <Pressable
                  onPress={clearRecentlyPlayed}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel="Clear recently played"
                >
                  <Text style={styles.clearText}>Clear</Text>
                </Pressable>
              )}

              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/see-all",
                    params: { type: "recent" },
                  })
                }
                hitSlop={12}
              >
                <ChevronRight color={colors.textSecondary} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {recentTracks.map((track) => (
              <TrackCard
                key={track.id}
                track={track}
                onPress={() => setCurrentTrack(track, recentTracks)}
              />
            ))}
          </ScrollView>

          {recentTracks.length === 0 && (
            <Text style={{ color: colors.textSecondary }}>
              {selectedCategory === "All"
                ? "Songs you play will show up here."
                : `No ${selectedCategory} songs played yet.`}
            </Text>
          )}
        </View>

        {/* TRENDING */}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Trending Now
            </Text>

            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/see-all",
                  params: { type: "trending" },
                })
              }
              hitSlop={12}
            >
              <ChevronRight color={colors.textSecondary} />
            </Pressable>
          </View>

          {isLoading && (
            <Text style={{ color: colors.textSecondary }}>
              Loading trending tracks...
            </Text>
          )}

          {isError && (
            <Text style={{ color: colors.textSecondary }}>
              {isOffline
                ? "You're offline. Trending songs need internet."
                : "Could not load trending tracks. Please try again later."}
            </Text>
          )}

          {!isLoading && !isError && filteredTrending.length === 0 && (
            <Text style={{ color: colors.textSecondary }}>
              {selectedCategory === "All"
                ? "No trending tracks available."
                : `No trending ${selectedCategory} tracks right now.`}
            </Text>
          )}

          {!isLoading && !isError && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {filteredTrending.map((track) => (
                <TrackCard
                  key={track.id}
                  track={track}
                  onPress={() => setCurrentTrack(track, filteredTrending)}
                />
              ))}
            </ScrollView>
          )}
        </View>


        {/* BOTTOM SPACING */}

        <View style={{ height: 30 }} />

      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: typeof Colors.dark) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    offlineBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: colors.primary,
      borderRadius: 14,
      padding: 14,
      marginBottom: 16,
    },

    offlineTitle: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "800",
    },

    offlineText: {
      color: "#FFFFFF",
      fontSize: 12,
      marginTop: 2,
    },

    content: {
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 110,
    },

    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    logo: {
      color: colors.primary,
      fontSize: 25,
      fontWeight: "900",
      letterSpacing: 2,
    },

    tagline: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 3,
    },

    headerActions: {
      flexDirection: "row",
      gap: 10,
    },

    iconButton: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },

    greeting: {
      marginTop: 30,
    },

    greetingTitle: {
      color: colors.text,
      fontSize: 25,
      fontWeight: "800",
    },

    greetingSubtitle: {
      color: colors.textSecondary,
      fontSize: 14,
      marginTop: 6,
    },

    searchBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: colors.surface,
      borderRadius: 14,
      paddingHorizontal: 15,
      height: 52,
      marginTop: 22,
    },

    searchPlaceholder: {
      color: colors.textSecondary,
      fontSize: 13,
    },

    section: {
      marginTop: 30,
    },

    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 16,
    },

    sectionActions: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      marginBottom: 16,
    },

    clearText: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: "700",
    },

    sectionTitle: {
      color: colors.text,
      fontSize: 19,
      fontWeight: "800",
      marginBottom: 16,
    },

    category: {
      paddingHorizontal: 18,
      paddingVertical: 10,
      backgroundColor: colors.surface,
      borderRadius: 22,
      marginRight: 10,
    },

    activeCategory: {
      backgroundColor: colors.primary,
    },

    categoryText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
    },

    activeCategoryText: {
      color: "#FFFFFF",
    },
  });