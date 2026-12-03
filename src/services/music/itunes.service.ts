import { create as createHttpClient } from "axios";

import type { Track } from "../../data/music";

// iTunes Search API: free, no key. Real songs from the big catalogs, but only
// 30-second previews (full songs are not available for free anywhere).
const itunesApi = createHttpClient({
  baseURL: "https://itunes.apple.com",
  timeout: 15000,
  // iTunes answers with content-type text/javascript, and sometimes with an
  // empty / non-JSON body (e.g. when rate limited). Never throw while parsing.
  transformResponse: (data) => {
    if (typeof data !== "string") return data;

    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  },
});

export interface Industry {
  label: string;
  term: string;
  country: string; // iTunes storefront
}

export const industries: Industry[] = [
  { label: "All", term: "top hits", country: "US" },
  { label: "Hollywood", term: "hollywood hits", country: "US" },
  { label: "Bollywood", term: "bollywood hits", country: "IN" },
  { label: "Tollywood", term: "telugu hits", country: "IN" },
  { label: "Kollywood", term: "tamil hits", country: "IN" },
  { label: "Mollywood", term: "malayalam hits", country: "IN" },
  { label: "Sandalwood", term: "kannada hits", country: "IN" },
  { label: "Punjabi", term: "punjabi hits", country: "IN" },
];

interface ItunesSong {
  trackId: number;
  trackName: string;
  artistName: string;
  artworkUrl100?: string;
  previewUrl?: string;
  trackTimeMillis?: number;
  primaryGenreName?: string;
}

const formatDuration = (millis: number): string => {
  const total = Math.floor(millis / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

const mapSong = (song: ItunesSong): Track => ({
  id: `itunes-${song.trackId}`,
  title: song.trackName,
  artist: song.artistName,
  // Ask for a bigger image than the 100x100 the API returns by default.
  artwork:
    song.artworkUrl100?.replace("100x100", "600x600") ??
    "https://placehold.co/600x600",
  duration: formatDuration(song.trackTimeMillis ?? 30000),
  genre: song.primaryGenreName ?? "Other",
  language: "Unknown",
  streamUrl: song.previewUrl,
  source: "itunes",
});

export const itunesService = {
  async search(
    term: string,
    country = "US",
    limit = 25
  ): Promise<Track[]> {
    const response = await itunesApi.get<{ results?: ItunesSong[] } | null>(
      "/search",
      {
        params: { term, country, media: "music", entity: "song", limit },
      }
    );

    if (!response.data || !Array.isArray(response.data.results)) {
      throw new Error("iTunes returned an unexpected response (try again)");
    }

    return response.data.results
      .filter((song) => Boolean(song.previewUrl))
      .map(mapSong);
  },
};
