import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { Track } from "../data/music";

// Songs the user picked from the phone's files. They are copied into the app's
// own storage, so they keep playing offline (and after the original moves).
interface DeviceState {
  pickedTracks: Track[];
  addPicked: (tracks: Track[]) => void;
  removePicked: (trackId: string) => void;
}

export const useDeviceStore = create<DeviceState>()(
  persist(
    (set) => ({
      pickedTracks: [],

      addPicked: (tracks) =>
        set((state) => {
          const known = new Set(state.pickedTracks.map((t) => t.id));
          return {
            pickedTracks: [
              ...state.pickedTracks,
              ...tracks.filter((t) => !known.has(t.id)),
            ],
          };
        }),

      removePicked: (trackId) =>
        set((state) => ({
          pickedTracks: state.pickedTracks.filter((t) => t.id !== trackId),
        })),
    }),
    {
      name: "melody-device-music",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
