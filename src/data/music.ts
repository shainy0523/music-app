export interface Track {
  id: string;
  title: string;
  artist: string;
  artwork: string;
  duration: string;
  genre: string;
  language: string;
  // Direct audio address: a Free To Use full song, an iTunes 30s preview, or a
  // file on the phone.
  streamUrl?: string;
  source?: "freetouse" | "itunes" | "device";
}

// Genre chips shown on Home and Explore.
export const categories = [
  "All",
  "Pop",
  "Hip-Hop",
  "Electronic",
  "Lo-Fi",
  "R&B",
];

// Spoken languages (reserved for language filtering).
export const languages = [
  "All",
  "English",
  "Hindi",
  "Tamil",
  "Telugu",
  "Malayalam",
  "Kannada",
  "Punjabi",
];
