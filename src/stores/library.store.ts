
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { Track } from "../data/music";

export interface Playlist {
  id: string;
  name: string;
  tracks: Track[];
}

interface LibraryState {
  likedTracks: Track[];
  recentlyPlayed: Track[];
  playlists: Playlist[];

  createPlaylist: (name: string) => string;
  deletePlaylist: (playlistId: string) => void;
  addToPlaylist: (playlistId: string, track: Track) => void;
  removeFromPlaylist: (playlistId: string, trackId: string) => void;

  toggleFavorite: (track: Track) => void;
  isFavorite: (trackId: string) => boolean;
  addRecentlyPlayed: (track: Track) => void;
  removeRecentlyPlayed: (trackId: string) => void;
  clearRecentlyPlayed: () => void;
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      likedTracks: [],
      recentlyPlayed: [],
      playlists: [],

      createPlaylist: (name) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

        set((state) => ({
          playlists: [
            ...state.playlists,
            { id, name: name.trim() || "New Playlist", tracks: [] },
          ],
        }));

        return id;
      },

      deletePlaylist: (playlistId) =>
        set((state) => ({
          playlists: state.playlists.filter(
            (playlist) => playlist.id !== playlistId
          ),
        })),

      addToPlaylist: (playlistId, track) =>
        set((state) => ({
          playlists: state.playlists.map((playlist) =>
            playlist.id === playlistId &&
            !playlist.tracks.some((item) => item.id === track.id)
              ? { ...playlist, tracks: [...playlist.tracks, track] }
              : playlist
          ),
        })),

      removeFromPlaylist: (playlistId, trackId) =>
        set((state) => ({
          playlists: state.playlists.map((playlist) =>
            playlist.id === playlistId
              ? {
                  ...playlist,
                  tracks: playlist.tracks.filter(
                    (item) => item.id !== trackId
                  ),
                }
              : playlist
          ),
        })),

      toggleFavorite: (track) =>
        set((state) => {
          const exists = state.likedTracks.some(
            (item) => item.id === track.id
          );

          return {
            likedTracks: exists
              ? state.likedTracks.filter(
                  (item) => item.id !== track.id
                )
              : [...state.likedTracks, track],
          };
        }),

      isFavorite: (trackId) =>
        get().likedTracks.some(
          (track) => track.id === trackId
        ),

      addRecentlyPlayed: (track) =>
        set((state) => ({
          recentlyPlayed: [
            track,
            ...state.recentlyPlayed.filter(
              (item) => item.id !== track.id
            ),
          ].slice(0, 20),
        })),

      removeRecentlyPlayed: (trackId) =>
        set((state) => ({
          recentlyPlayed: state.recentlyPlayed.filter(
            (item) => item.id !== trackId
          ),
        })),

      clearRecentlyPlayed: () => set({ recentlyPlayed: [] }),
    }),
    {
      name: "melody-library",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);