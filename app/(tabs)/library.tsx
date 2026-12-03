import type { ReactNode } from "react";
import { useState } from "react";


import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { useRouter } from "expo-router";
import { ChevronRight, Clock, Heart, ListMusic, Plus, Smartphone, Trash2 } from "lucide-react-native";

import type { Track } from "../../src/data/music";

import TrackRow from "../../src/components/music/TrackRow";

import { Colors } from "@/src/theme/color";
import { useLibraryStore } from "../../src/stores/library.store";
import { usePlayerStore } from "../../src/stores/player.store";
import { useThemeStore } from "../../src/stores/theme.store";

type LibraryTab = "Liked" | "Recent" | "Playlists";

export default function LibraryScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] =
    useState<LibraryTab>("Liked");

  const theme = useThemeStore((state) => state.theme);
  const colors = Colors[theme];

  const likedTracks = useLibraryStore(
    (state) => state.likedTracks
  );

  const recentlyPlayed = useLibraryStore(
    (state) => state.recentlyPlayed
  );

  const toggleFavorite = useLibraryStore(
    (state) => state.toggleFavorite
  );

  const removeRecentlyPlayed = useLibraryStore(
    (state) => state.removeRecentlyPlayed
  );

  const setCurrentTrack = usePlayerStore(
    (state) => state.setCurrentTrack
  );

  const playlists = useLibraryStore((state) => state.playlists);
  const createPlaylist = useLibraryStore((state) => state.createPlaylist);
  const deletePlaylist = useLibraryStore((state) => state.deletePlaylist);

  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleCreatePlaylist = () => {
    // Fall back to a default name so tapping + always does something.
    const name =
      newPlaylistName.trim() || `Playlist ${playlists.length + 1}`;

    setExpandedId(createPlaylist(name));
    setNewPlaylistName("");
  };

  // "My Favorites" always mirrors the liked songs; the rest are user playlists.
  const allPlaylists = [
    {
      id: "favorites",
      name: "My Favorites",
      description: "Songs you liked",
      tracks: likedTracks,
      removable: false,
    },
    ...playlists.map((playlist) => ({
      ...playlist,
      description: "Your playlist",
      removable: true,
    })),
  ];

  const renderTab = (
    tab: LibraryTab,
    icon: ReactNode
  ) => {
    const active = activeTab === tab;

    return (
      <Pressable
        onPress={() => setActiveTab(tab)}
        style={[
          styles.tab,
          {
            backgroundColor: active
              ? colors.primary
              : colors.surface,
          },
        ]}
      >
        {icon}

        <Text
          style={{
            color: active ? "#FFFFFF" : colors.textSecondary,
            fontWeight: "700",
            fontSize: 11,
          }}
        >
          {tab}
        </Text>
      </Pressable>
    );
  };

  const renderTracks = (
    tracks: Track[],
    onRemove?: (track: Track) => void
  ) => {
    if (tracks.length === 0) {
      return (
        <View style={styles.empty}>
          <Text style={{ color: colors.textSecondary }}>
            Nothing here yet.
          </Text>
        </View>
      );
    }

    return tracks.map((track) => (
      <TrackRow
        key={track.id}
        track={track}
        onPress={() => setCurrentTrack(track, tracks)}
        isFavorite={likedTracks.some(
          (item) => item.id === track.id
        )}
        onFavorite={() => toggleFavorite(track)}
        onRemove={onRemove ? () => onRemove(track) : undefined}
      />
    ));
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
      edges={["top"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.heading, { color: colors.text }]}>
          Your Library
        </Text>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Your music, your collection.
        </Text>

        {/* MUSIC STORED ON THE PHONE (works offline) */}

        <Pressable
          onPress={() => router.push("/device")}
          style={[styles.deviceCard, { backgroundColor: colors.surface }]}
        >
          <View
            style={[
              styles.deviceIcon,
              { backgroundColor: colors.surfaceSecondary },
            ]}
          >
            <Smartphone color={colors.primary} size={22} />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={[styles.deviceTitle, { color: colors.text }]}>
              On This Device
            </Text>

            <Text style={{ color: colors.textSecondary, fontSize: 11 }}>
              Play songs stored on your phone, even offline
            </Text>
          </View>

          <ChevronRight color={colors.textSecondary} size={20} />
        </Pressable>

        {/* LIBRARY TABS */}

        <View style={styles.tabs}>
          {renderTab(
            "Liked",
            <Heart
              size={16}
              color={activeTab === "Liked" ? "#FFFFFF" : colors.textSecondary}
            />
          )}

          {renderTab(
            "Recent",
            <Clock
              size={16}
              color={activeTab === "Recent" ? "#FFFFFF" : colors.textSecondary}
            />
          )}

          {renderTab(
            "Playlists",
            <ListMusic
              size={16}
              color={activeTab === "Playlists" ? "#FFFFFF" : colors.textSecondary}
            />
          )}
        </View>

        {/* LIKED SONGS */}

        {activeTab === "Liked" && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Liked Songs ({likedTracks.length})
            </Text>

            {renderTracks(likedTracks)}
          </View>
        )}

        {/* RECENTLY PLAYED */}

        {activeTab === "Recent" && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Recently Played ({recentlyPlayed.length})
            </Text>

            {renderTracks(recentlyPlayed, (track) =>
              removeRecentlyPlayed(track.id)
            )}
          </View>
        )}

        {/* PLAYLISTS */}

        {activeTab === "Playlists" && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Your Playlists
            </Text>

            <View style={styles.createRow}>
              <TextInput
                value={newPlaylistName}
                onChangeText={setNewPlaylistName}
                onSubmitEditing={handleCreatePlaylist}
                placeholder="New playlist name"
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.createInput,
                  { color: colors.text, backgroundColor: colors.surface },
                ]}
              />

              <Pressable
                onPress={handleCreatePlaylist}
                style={[
                  styles.createButton,
                  { backgroundColor: colors.primary },
                ]}
              >
                <Plus color="#FFFFFF" size={20} />
              </Pressable>
            </View>

            {allPlaylists.map((playlist) => {
              const expanded = expandedId === playlist.id;

              return (
                <View key={playlist.id}>
                  <Pressable
                    onPress={() =>
                      setExpandedId(expanded ? null : playlist.id)
                    }
                    style={[
                      styles.playlist,
                      { backgroundColor: colors.surface },
                    ]}
                  >
                    <View
                      style={[
                        styles.playlistIcon,
                        { backgroundColor: colors.surfaceSecondary },
                      ]}
                    >
                      <ListMusic color={colors.primary} size={25} />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={[styles.playlistName, { color: colors.text }]}>
                        {playlist.name}
                      </Text>

                      <Text style={{ color: colors.textSecondary, fontSize: 11 }}>
                        {playlist.description}
                      </Text>

                      <Text style={{ color: colors.textSecondary, fontSize: 10, marginTop: 4 }}>
                        {playlist.tracks.length} tracks
                      </Text>
                    </View>

                    {playlist.removable && (
                      <Pressable
                        onPress={() => deletePlaylist(playlist.id)}
                        hitSlop={10}
                      >
                        <Trash2 color={colors.textSecondary} size={19} />
                      </Pressable>
                    )}
                  </Pressable>

                  {expanded && (
                    <View style={styles.playlistTracks}>
                      {playlist.tracks.length === 0 ? (
                        <Text style={{ color: colors.textSecondary }}>
                          No songs yet. Add some from the player.
                        </Text>
                      ) : (
                        playlist.tracks.map((track) => (
                          <TrackRow
                            key={track.id}
                            track={track}
                            onPress={() =>
                              setCurrentTrack(track, playlist.tracks)
                            }
                            isFavorite={likedTracks.some(
                              (item) => item.id === track.id
                            )}
                            onFavorite={() => toggleFavorite(track)}
                          />
                        ))
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        <View style={{ height: 35 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  deviceCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: 16,
    marginTop: 20,
  },

  deviceIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  deviceTitle: {
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 3,
  },

  createRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },

  createInput: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    paddingHorizontal: 14,
  },

  createButton: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  playlistTracks: {
    marginTop: 6,
    marginBottom: 12,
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

  tabs: {
    flexDirection: "row",
    gap: 9,
    marginTop: 25,
  },

  tab: {
    flex: 1,
    minHeight: 43,
    borderRadius: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },

  section: {
    marginTop: 30,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
  },

  empty: {
    paddingVertical: 60,
    alignItems: "center",
  },

  playlist: {
    flexDirection: "row",
    alignItems: "center",
    padding: 13,
    borderRadius: 14,
    marginBottom: 12,
    gap: 14,
  },

  playlistIcon: {
    width: 58,
    height: 58,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  playlistName: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 5,
  },
});