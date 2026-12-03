import { useCallback, useEffect, useMemo, useState } from "react";

import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import * as DocumentPicker from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";
import type { Asset } from "expo-media-library/legacy";

import { ChevronLeft, FilePlus, RefreshCw, Search } from "lucide-react-native";

import TrackRow from "../src/components/music/TrackRow";
import MiniPlayer from "../src/components/player/MiniPlayer";
import type { Track } from "../src/data/music";
import { useDeviceStore } from "../src/stores/device.store";
import { useLibraryStore } from "../src/stores/library.store";
import { usePlayerStore } from "../src/stores/player.store";
import { isExpoGo } from "../src/utils/environment";
import { useThemeStore } from "../src/stores/theme.store";

import { Colors } from "@/src/theme/color";

type ScanStatus =
  | "idle"
  | "expogo"
  | "loading"
  | "ready"
  | "denied"
  | "unsupported"
  | "error";

const MAX_SCANNED_SONGS = 3000;

const formatDuration = (seconds: number): string => {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

const stripExtension = (name: string) => name.replace(/\.[^/.]+$/, "");

const assetToTrack = (asset: Asset): Track => ({
  id: `device-${asset.id}`,
  title: stripExtension(asset.filename),
  artist: "On this device",
  artwork: "",
  duration: formatDuration(asset.duration),
  genre: "Device",
  language: "Unknown",
  streamUrl: asset.uri,
  source: "device",
});

// Copies a picked file into the app's own folder. Tries the current file API
// first, then the older one, because either can be refused for a given uri.
const copyPickedFile = async (sourceUri: string, destination: File) => {
  try {
    new File(sourceUri).copy(destination);
    if (destination.exists) return;
  } catch {
    // fall through to the older API
  }

  const legacy = await import("expo-file-system/legacy");
  await legacy.copyAsync({ from: sourceUri, to: destination.uri });
};

interface ScanResult {
  status: "ready" | "denied" | "error";
  tracks: Track[];
  message: string;
}

// Reads the audio files from the Android music library (never throws).
const scanMusicLibrary = async (): Promise<ScanResult> => {
  try {
    // Loaded only here so Expo Go never touches the module (it warns on use).
    const MediaLibrary = await import("expo-media-library/legacy");

    let permission = await MediaLibrary.getPermissionsAsync(false, ["audio"]);

    if (!permission.granted) {
      permission = await MediaLibrary.requestPermissionsAsync(false, ["audio"]);
    }

    if (!permission.granted) {
      return { status: "denied", tracks: [], message: "" };
    }

    const found: Track[] = [];
    let after: string | undefined;

    // Read the library page by page (capped so huge libraries stay fast).
    while (found.length < MAX_SCANNED_SONGS) {
      const page = await MediaLibrary.getAssetsAsync({
        mediaType: "audio",
        first: 300,
        after,
        sortBy: [["creationTime", false]],
      });

      found.push(...page.assets.map(assetToTrack));

      if (!page.hasNextPage) break;
      after = page.endCursor;
    }

    return { status: "ready", tracks: found, message: "" };
  } catch (error) {
    return {
      status: "error",
      tracks: [],
      message: error instanceof Error ? error.message : String(error),
    };
  }
};

export default function DeviceMusicScreen() {
  const router = useRouter();

  const theme = useThemeStore((state) => state.theme);
  const colors = Colors[theme];

  const setCurrentTrack = usePlayerStore((state) => state.setCurrentTrack);

  const likedTracks = useLibraryStore((state) => state.likedTracks);
  const toggleFavorite = useLibraryStore((state) => state.toggleFavorite);

  const pickedTracks = useDeviceStore((state) => state.pickedTracks);
  const addPicked = useDeviceStore((state) => state.addPicked);
  const removePicked = useDeviceStore((state) => state.removePicked);

  // Scanning the phone's music library only works on Android. iOS apps cannot
  // read the Music library, so there you add files with the picker instead.
  const canScan = Platform.OS === "android";

  const [scanned, setScanned] = useState<Track[]>([]);
  const [status, setStatus] = useState<ScanStatus>(() => {
    if (!canScan) return "unsupported";
    return isExpoGo ? "expogo" : "loading";
  });
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");

  // Runs the scan and stores its outcome. Not called directly from the effect
  // body: the state is only set after the scan finishes.
  const loadLibrary = useCallback(() => {
    if (!canScan || isExpoGo) return Promise.resolve();

    return scanMusicLibrary().then((result) => {
      setScanned(result.tracks);
      setStatus(result.status);
      setMessage(result.message);
    });
  }, [canScan]);

  // Scan once when the screen opens.
  useEffect(() => {
    void loadLibrary();
  }, [loadLibrary]);

  // The "Scan phone" button.
  const rescan = () => {
    if (canScan && !isExpoGo) {
      setStatus("loading");
      setMessage("");
    }

    void loadLibrary();
  };

  const pickFiles = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "audio/*",
        multiple: true,
        // Read straight from where the user picked it. The cache copy the
        // picker makes can be blocked ("Missing READ permission") in Expo Go.
        copyToCacheDirectory: false,
      });

      if (result.canceled) return;

      // Keep a copy inside the app so the songs still play offline later.
      const folder = new Directory(Paths.document, "music");
      if (!folder.exists) folder.create({ idempotent: true });

      const added: Track[] = [];

      for (const asset of result.assets) {
        const safeName = asset.name.replace(/[^\w.\-]+/g, "_");
        const stamp = `${Date.now()}-${added.length}`;
        const destination = new File(folder, `${stamp}-${safeName}`);

        await copyPickedFile(asset.uri, destination);

        if (!destination.exists) {
          throw new Error(`Could not save "${asset.name}" on the phone`);
        }

        const megabytes = (destination.size / (1024 * 1024)).toFixed(1);

        if (__DEV__) {
          console.log(`[device] saved ${asset.name} -> ${destination.uri}`);
        }

        added.push({
          id: `device-file-${stamp}`,
          title: stripExtension(asset.name),
          artist: `On this device · ${megabytes} MB`,
          artwork: "",
          duration: "",
          genre: "Device",
          language: "Unknown",
          streamUrl: destination.uri,
          source: "device",
        });
      }

      addPicked(added);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  };

  const allTracks = useMemo(
    () => [...pickedTracks, ...scanned],
    [pickedTracks, scanned]
  );

  const visibleTracks = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return allTracks;

    return allTracks.filter((track) =>
      track.title.toLowerCase().includes(search)
    );
  }, [allTracks, query]);

  // Takes a song out of this list. Only the copy the app made is deleted; the
  // original file on the phone is never touched.
  const removeSong = (track: Track) => {
    if (usePlayerStore.getState().currentTrack?.id === track.id) {
      usePlayerStore.getState().stopPlayback();
    }

    try {
      if (track.streamUrl) {
        const copy = new File(track.streamUrl);
        if (copy.exists) copy.delete();
      }
    } catch {
      // The list entry is removed even if the copy could not be deleted.
    }

    removePicked(track.id);
  };

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  const statusText = (() => {
    if (status === "loading") return "Looking for music on your phone...";
    if (status === "denied")
      return "Music access was not allowed. Allow it in your phone's settings for this app, or add files by hand below.";
    if (status === "expogo")
      return `Scanning the phone's music does not work inside Expo Go. Use "Add files" below to pick songs, or install the development build for full scanning.${
        message ? `\n\nProblem adding files: ${message}` : ""
      }`;
    if (status === "unsupported")
      return Platform.OS === "web"
        ? "Open the app on your phone to play songs stored on it."
        : "iPhone does not let apps read the Music library. Add songs from the Files app with the button below.";
    if (status === "error")
      return `Could not read the music library${
        message ? ` (${message})` : ""
      }. You can still add songs by hand with the button below.`;
    if (status === "ready" && allTracks.length === 0)
      return "No songs found on this phone yet. Add some with the button below.";
    return message;
  })();

  const header = (
    <View>
      <View style={styles.titleRow}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <ChevronLeft color={colors.text} size={28} />
        </Pressable>

        <Text style={[styles.title, { color: colors.text }]}>
          On This Device
        </Text>
      </View>

      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Songs stored on your phone play without internet.
      </Text>

      <View style={styles.actions}>
        {canScan && (
          <Pressable
            onPress={rescan}
            style={[styles.actionButton, { backgroundColor: colors.surface }]}
          >
            <RefreshCw color={colors.primary} size={17} />
            <Text style={[styles.actionText, { color: colors.text }]}>
              Scan phone
            </Text>
          </Pressable>
        )}

        {Platform.OS !== "web" && (
          <Pressable
            onPress={pickFiles}
            style={[styles.actionButton, { backgroundColor: colors.primary }]}
          >
            <FilePlus color="#FFFFFF" size={17} />
            <Text style={[styles.actionText, { color: "#FFFFFF" }]}>
              Add files
            </Text>
          </Pressable>
        )}
      </View>

      <View style={[styles.searchBar, { backgroundColor: colors.surface }]}>
        <Search color={colors.textSecondary} size={18} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search your songs"
          placeholderTextColor={colors.textSecondary}
          style={[styles.searchInput, { color: colors.text }]}
        />
      </View>

      {Boolean(statusText) && (
        <Text style={[styles.status, { color: colors.textSecondary }]}>
          {statusText}
        </Text>
      )}

      {allTracks.length > 0 && (
        <Text style={[styles.count, { color: colors.text }]}>
          {visibleTracks.length} songs
        </Text>
      )}
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <FlatList
        data={visibleTracks}
        keyExtractor={(track) => track.id}
        ListHeaderComponent={header}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={15}
        windowSize={9}
        renderItem={({ item }) => (
          <TrackRow
            track={item}
            onPress={() => setCurrentTrack(item, visibleTracks)}
            isFavorite={likedTracks.some((liked) => liked.id === item.id)}
            onFavorite={() => toggleFavorite(item)}
            onRemove={
              item.id.startsWith("device-file-")
                ? () => removeSong(item)
                : undefined
            }
          />
        )}
      />

      {/* The tab bar's mini player is not on this screen, so show one here. */}
      <MiniPlayer />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },

  list: {
    paddingBottom: 40,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
  },

  backButton: {
    marginLeft: -6,
  },

  title: {
    fontSize: 24,
    fontWeight: "900",
  },

  subtitle: {
    fontSize: 13,
    marginTop: 6,
  },

  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
  },

  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 22,
  },

  actionText: {
    fontSize: 13,
    fontWeight: "700",
  },

  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 46,
    borderRadius: 14,
    paddingHorizontal: 14,
    marginTop: 16,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
  },

  status: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 16,
  },

  count: {
    fontSize: 16,
    fontWeight: "800",
    marginTop: 20,
    marginBottom: 6,
  },
});
