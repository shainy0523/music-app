import { create as createHttpClient, isAxiosError } from "axios";
import { Platform } from "react-native";

import type { Track } from "../../data/music";

// Free To Use public API (https://freetouse.com/api): full-length MP3 tracks,
// no API key. Royalty-free music made for creators, not chart / film hits.
//
// LICENSE: the Free License allows personal, non-commercial use only. Using the
// music in a "Digital Product" (an app made to earn money or promote a business)
// needs a paid Free To Use license. Premium tracks are skipped below.
const freeToUseApi = createHttpClient({
  baseURL: "https://api.freetouse.com/v3",
  timeout: 15000,
});

interface FreeToUseTrack {
  id: string;
  title: string;
  // [sequence, { id, name }] pairs
  artists?: [number, { id: string; name: string }][];
  genre?: string | null;
  is_premium?: boolean;
  duration: number; // seconds
  thumbnails?: { sm?: string; md?: string; lg?: string; xl?: string };
  files?: { mp3?: string };
}

interface FreeToUseListResponse {
  ok: boolean;
  data?: FreeToUseTrack[];
  error?: string;
}

const formatDuration = (seconds: number): string => {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

const mapTrack = (track: FreeToUseTrack): Track => ({
  id: `ftu-${track.id}`,
  title: track.title,
  artist:
    [...(track.artists ?? [])]
      .sort((a, b) => a[0] - b[0])
      .map(([, artist]) => artist.name)
      .join(", ") || "Unknown Artist",
  artwork: track.thumbnails?.md ?? track.thumbnails?.sm ?? "",
  duration: formatDuration(track.duration),
  genre: track.genre ?? "Other",
  language: "Unknown",
  streamUrl: track.files?.mp3,
  source: "freetouse",
});

const fetchTracks = async (
  path: string,
  params: Record<string, string | number>
): Promise<Track[]> => {
  let response;

  try {
    // Many tracks are premium (paid license) and get filtered out below, so ask
    // for extra to still end up with a good number of free ones.
    response = await freeToUseApi.get<FreeToUseListResponse>(path, {
      params: { limit: 60, ...params },
    });
  } catch (error) {
    // The API only allows its own website in browsers (no CORS for others), so
    // a web page gets a bare "Network Error". Phone apps are not affected.
    if (Platform.OS === "web" && isAxiosError(error) && !error.response) {
      throw new Error(
        "Free To Use blocks browser requests. Open the app on your phone to play full songs."
      );
    }

    throw error;
  }

  if (!response.data.ok) {
    throw new Error(response.data.error ?? "Free To Use request failed");
  }

  return (response.data.data ?? [])
    .filter((track) => !track.is_premium && Boolean(track.files?.mp3))
    .slice(0, 30)
    .map(mapTrack);
};

export const freeToUseService = {
  // Most played tracks.
  getTrendingTracks: () =>
    fetchTracks("/music/tracks/all", { order: "plays", sort: "desc" }),

  // Matches titles, tags, categories and artists.
  searchTracks: (query: string) =>
    fetchTracks("/music/tracks/search", { query }),
};
