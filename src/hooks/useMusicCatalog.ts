import { useQuery } from "@tanstack/react-query";

import type { Track } from "../data/music";
import { freeToUseService } from "../services/music/freetouse.service";
import { industries, itunesService } from "../services/music/itunes.service";

// Home -> Trending Now: full-length songs from Free To Use (most played).
export const useTrendingTracks = () =>
  useQuery({
    queryKey: ["freetouse", "trending"],
    queryFn: () => freeToUseService.getTrendingTracks(),
    staleTime: 1000 * 60 * 5,
    retry: 2,
    retryDelay: (attempt) => 1000 * (attempt + 1),
  });

// Explore -> "Full songs": Free To Use, optionally narrowed by a genre word.
export const useFullSongs = (genre = "All", enabled = true) =>
  useQuery({
    enabled,
    queryKey: ["freetouse", "explore", genre],
    queryFn: () =>
      genre === "All"
        ? freeToUseService.getTrendingTracks()
        : freeToUseService.searchTracks(genre),
    staleTime: 1000 * 60 * 10,
    retry: 2,
    retryDelay: (attempt) => 1000 * (attempt + 1),
  });

// Explore: real songs from iTunes (30-second previews), by film industry and
// an optional genre word, e.g. "bollywood hits Pop".
export const useExploreTracks = (
  industryLabel: string,
  genre = "All",
  enabled = true
) => {
  const industry =
    industries.find((item) => item.label === industryLabel) ?? industries[0];

  return useQuery({
    enabled,
    queryKey: ["itunes", "explore", industry.label, genre],
    queryFn: () =>
      itunesService.search(
        `${industry.term} ${genre === "All" ? "" : genre}`.trim(),
        industry.country
      ),
    staleTime: 1000 * 60 * 10,
    // iTunes rate-limits bursts of requests, so retry a few times with a delay.
    retry: 3,
    retryDelay: (attempt) => 1000 * (attempt + 1),
  });
};

// Search: full songs (Free To Use) first, then iTunes previews of real songs.
// If one source fails, the other still returns results.
export const useSearchTracks = (query: string) =>
  useQuery({
    queryKey: ["search", query],
    enabled: query.trim().length >= 2,
    staleTime: 1000 * 60 * 2,
    retry: 0,
    queryFn: async (): Promise<Track[]> => {
      const [full, previews] = await Promise.allSettled([
        freeToUseService.searchTracks(query),
        itunesService.search(query, "IN", 20),
      ]);

      if (full.status === "rejected" && previews.status === "rejected") {
        throw previews.reason;
      }

      return [
        ...(full.status === "fulfilled" ? full.value : []),
        ...(previews.status === "fulfilled" ? previews.value : []),
      ];
    },
  });
