
import {
  createAudioPlayer,
  setAudioModeAsync,
} from "expo-audio";
import { File, Paths } from "expo-file-system";
import { create } from "zustand";

import type { Track } from "../data/music";
import { isExpoGo } from "../utils/environment";
import { useLibraryStore } from "./library.store";

import type { AudioPlayer } from "expo-audio";

// One audio player for the entire app, created on first use. It must not be
// created at import time: the web server-side render has no `Audio` object.
let audioPlayerInstance: AudioPlayer | null = null;

// A playback error is kept until the next song is chosen. Status updates arrive
// every 500ms, and without this a one-off error would be wiped immediately.
let stickyError: string | null = null;
let loadWatchdog: ReturnType<typeof setTimeout> | null = null;
let lastLogged = "";

// Songs added with "Add files" are saved by the app. The app's folder can get
// a new absolute path after an app update (iOS), so if the saved address no
// longer exists, look for the same file name in the current folder.
const resolveDeviceUri = (savedUri: string): string | null => {
  try {
    if (new File(savedUri).exists) return savedUri;

    const name = decodeURIComponent(savedUri.split("/").pop() ?? "");
    if (!name) return null;

    const current = new File(Paths.document, "music", name);
    return current.exists ? current.uri : null;
  } catch {
    // If the check itself fails, let the player try the saved address.
    return savedUri;
  }
};

const getAudioPlayer = (): AudioPlayer => {
  if (!audioPlayerInstance) {
    audioPlayerInstance = createAudioPlayer(null, {
      updateInterval: 500,
    });

    // Listen to actual audio playback updates.
    audioPlayerInstance.addListener("playbackStatusUpdate", (status) => {
      if (status.error) stickyError = status.error;

      // Dev-only trace in the Metro terminal (only when something changes).
      if (__DEV__) {
        const summary = `playing=${status.playing} loaded=${status.isLoaded} error=${status.error ?? "none"}`;
        if (summary !== lastLogged) {
          lastLogged = summary;
          console.log(`[player] ${summary}`);
        }
      }

      usePlayerStore.setState({
        // On web the status event can say "not playing" while a song is still
        // loading (e.g. `loadeddata` fires before playback is far enough along),
        // even though play() was already called. The player's own flag is set
        // as soon as playback starts, so trust either of them (unless errored).
        isPlaying:
          !status.error &&
          (status.playing || audioPlayerInstance?.playing === true),
        // On web, duration can be NaN/Infinity until metadata has loaded.
        currentTime: Number.isFinite(status.currentTime) ? status.currentTime : 0,
        duration: Number.isFinite(status.duration) ? status.duration : 0,
        error: stickyError,
      });

      // Move on to the next song when the current one ends.
      if (status.didJustFinish) {
        void usePlayerStore.getState().playNext();
      }
    });
  }

  return audioPlayerInstance;
};

interface PlayerState {
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  error: string | null;
  skipBy: (seconds: number) => void;
  // Play a track. Pass the list it was picked from so next/previous work.
  setCurrentTrack: (track: Track, queue?: Track[]) => Promise<void>;
  playNext: () => Promise<void>;
  playPrevious: () => Promise<void>;
  togglePlayback: () => void;
  stopPlayback: () => void;
  seekTo: (seconds: number) => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrack: null,
  queue: [],
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  error: null,
  skipBy: (seconds) => {
    const { currentTime, duration } = get();
    if (!Number.isFinite(duration) || duration <= 0) return;

    const newTime = Math.max(
      0,
      Math.min(currentTime + seconds, duration)
    );

    getAudioPlayer().seekTo(newTime);
  },

  setCurrentTrack: async (track, queue) => {
    try {
      const existingQueue = get().queue;

      set({
        currentTrack: track,
        queue:
          queue ??
          (existingQueue.some((item) => item.id === track.id)
            ? existingQueue
            : [track]),
        isPlaying: false,
        currentTime: 0,
        duration: 0,
        error: null,
      });

      useLibraryStore.getState().addRecentlyPlayed(track);

      stickyError = null;
      if (loadWatchdog) clearTimeout(loadWatchdog);

      await setAudioModeAsync(
        isExpoGo
          ? { playsInSilentMode: true }
          : {
              playsInSilentMode: true,
              // Keep playing when the screen is locked or the app is in the background.
              shouldPlayInBackground: true,
              // Needed so the OS ties the lock-screen controls to this player.
              interruptionMode: "doNotMix",
            }
      );

      // iTunes previews and phone files carry their own audio address.
      let streamUrl = track.streamUrl;

      if (!streamUrl) {
        // e.g. a song saved earlier from a source the app no longer uses.
        stickyError =
          "this song has no audio source any more. Remove it and play it again from Search.";
        set({ isPlaying: false, error: stickyError });
        return;
      }

      const player = getAudioPlayer();

      // A song on the phone may have been deleted or moved since it was listed.
      if (track.source === "device" && streamUrl.startsWith("file://")) {
        const resolved = resolveDeviceUri(streamUrl);

        if (!resolved) {
          stickyError =
            "this file is no longer on the phone. Add it again with Add files.";
          set({ isPlaying: false, error: stickyError });
          return;
        }

        streamUrl = resolved;
      }

      if (__DEV__) console.log(`[player] loading ${streamUrl}`);

      // Stop the old song first so a new file never keeps playing the old one.
      try {
        player.pause();
      } catch {
        // nothing was loaded yet
      }

      player.replace(streamUrl);
      player.play();

      // If nothing has loaded after 8s, say so instead of failing silently.
      loadWatchdog = setTimeout(() => {
        const state = usePlayerStore.getState();

        if (state.currentTrack?.id === track.id && !getAudioPlayer().isLoaded) {
          stickyError =
            "the audio did not load. The file may be unreadable, in an unsupported format, or the connection is too slow.";
          usePlayerStore.setState({ isPlaying: false, error: stickyError });
        }
      }, 8000);

      // Show title / artwork / play-pause on the lock screen and notification.
      // On Android this is also required for background playback to last
      // longer than ~3 minutes. Not available on every platform (e.g. web).
      try {
        if (!isExpoGo) player.setActiveForLockScreen?.(true, {
          title: track.title,
          artist: track.artist,
          artworkUrl: track.artwork || undefined,
        });
      } catch {
        // Lock-screen controls are a nice-to-have; never block playback.
      }
    } catch (error) {
      set({
        isPlaying: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to play this track",
      });
    }
  },

  playNext: async () => {
    const { queue, currentTrack, setCurrentTrack } = get();
    if (!currentTrack || queue.length === 0) return;

    const index = queue.findIndex((item) => item.id === currentTrack.id);
    // Wrap around to the first song after the last one.
    const next = queue[(index + 1) % queue.length];

    await setCurrentTrack(next);
  },

  playPrevious: async () => {
    const { queue, currentTrack, setCurrentTrack } = get();
    if (!currentTrack || queue.length === 0) return;

    const index = queue.findIndex((item) => item.id === currentTrack.id);
    // Wrap around to the last song before the first one.
    const previous = queue[(index - 1 + queue.length) % queue.length];

    await setCurrentTrack(previous);
  },

  togglePlayback: () => {
    if (!get().currentTrack) return;

    if (getAudioPlayer().playing) {
      getAudioPlayer().pause();
    } else {
      getAudioPlayer().play();
    }
  },

  stopPlayback: () => {
    getAudioPlayer().pause();
    getAudioPlayer().seekTo(0);

    try {
      if (!isExpoGo) getAudioPlayer().clearLockScreenControls?.();
    } catch {
      // ignore
    }

    set({
      isPlaying: false,
      currentTime: 0,
      currentTrack: null,
      queue: [],
    });
  },

  seekTo: (seconds) => {
    // Ignore invalid values (NaN/Infinity) which the web audio element rejects.
    if (!Number.isFinite(seconds)) return;

    getAudioPlayer().seekTo(Math.max(0, seconds));
  },
}));