import { useState } from "react";

import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Check, Plus, X } from "lucide-react-native";

import { Colors } from "@/src/theme/color";
import type { Track } from "../../data/music";
import { useLibraryStore } from "../../stores/library.store";
import { useThemeStore } from "../../stores/theme.store";

interface Props {
  track: Track;
  visible: boolean;
  onClose: () => void;
}

// Bottom sheet that lets the user add / remove a track from their playlists,
// or create a new playlist that already contains the track.
export default function PlaylistPicker({ track, visible, onClose }: Props) {
  const theme = useThemeStore((state) => state.theme);
  const colors = Colors[theme];

  const playlists = useLibraryStore((state) => state.playlists);
  const createPlaylist = useLibraryStore((state) => state.createPlaylist);
  const addToPlaylist = useLibraryStore((state) => state.addToPlaylist);
  const removeFromPlaylist = useLibraryStore(
    (state) => state.removeFromPlaylist
  );

  const [newName, setNewName] = useState("");

  const handleCreate = () => {
    const name = newName.trim() || `Playlist ${playlists.length + 1}`;

    const id = createPlaylist(name);
    addToPlaylist(id, track);
    setNewName("");
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose} />

      <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            Add to playlist
          </Text>

          <Pressable onPress={onClose} hitSlop={10}>
            <X color={colors.text} size={22} />
          </Pressable>
        </View>

        <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">
          {playlists.length === 0 && (
            <Text style={{ color: colors.textSecondary, marginBottom: 12 }}>
              You have no playlists yet. Create one below.
            </Text>
          )}

          {playlists.map((playlist) => {
            const included = playlist.tracks.some(
              (item) => item.id === track.id
            );

            return (
              <Pressable
                key={playlist.id}
                style={styles.row}
                onPress={() =>
                  included
                    ? removeFromPlaylist(playlist.id, track.id)
                    : addToPlaylist(playlist.id, track)
                }
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: colors.text }]}>
                    {playlist.name}
                  </Text>

                  <Text style={{ color: colors.textSecondary, fontSize: 11 }}>
                    {playlist.tracks.length} tracks
                  </Text>
                </View>

                <View
                  style={[
                    styles.check,
                    {
                      borderColor: colors.primary,
                      backgroundColor: included
                        ? colors.primary
                        : "transparent",
                    },
                  ]}
                >
                  {included && <Check color="#FFFFFF" size={14} />}
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.createRow}>
          <TextInput
            value={newName}
            onChangeText={setNewName}
            onSubmitEditing={handleCreate}
            placeholder="New playlist name"
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.input,
              {
                color: colors.text,
                backgroundColor: colors.surfaceSecondary,
              },
            ]}
          />

          <Pressable
            onPress={handleCreate}
            style={[styles.createButton, { backgroundColor: colors.primary }]}
          >
            <Plus color="#FFFFFF" size={20} />
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  sheet: {
    padding: 20,
    paddingBottom: 30,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "70%",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  title: {
    fontSize: 18,
    fontWeight: "800",
  },

  list: {
    marginBottom: 12,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },

  name: {
    fontSize: 15,
    fontWeight: "700",
  },

  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },

  createRow: {
    flexDirection: "row",
    gap: 10,
  },

  input: {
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
});
