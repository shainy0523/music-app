# TUNELY

A music player app built with Expo (React Native) and TypeScript.

## Features

- **Home** – time-based greeting, genre chips, recently played, trending songs
- **Search** – full-length songs (Free To Use) plus 30-second previews of hit songs (iTunes)
- **Explore** – browse by genre, and by film industry (Hollywood, Bollywood, Tollywood, ...)
- **Player** – play/pause, next/previous, draggable progress bar, like, add to playlist
- **Library** – liked songs, recently played, your own playlists (saved on the phone)
- **On This Device** – plays songs stored on the phone, with or without internet
  (scan the phone on Android, or add files with the picker on Android and iOS)
- **Offline mode** – with no internet, the app opens the songs stored on the phone
- Light and dark theme

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go**, or press `a` / `i` / `w` for an emulator or the web.

| Command | What it does |
| --- | --- |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |

## Expo Go limits

Expo Go cannot do everything. These need a **development build**
(`npx expo run:android`, or `eas build --profile development`):

- music keeps playing with the screen locked / lock-screen controls
- scanning all songs on the phone (Expo Go still supports **Add files**)

Before building, change `android.package` in `app.json` from the placeholder
`com.yourname.tunely` to your own id.

## Project structure

```
app/                 screens (Expo Router): tabs, player, device, see-all
src/components/      reusable UI (TrackRow, MiniPlayer, PlaylistPicker, ...)
src/hooks/           react-query hooks, network state, seek bar
src/services/music/  Free To Use and iTunes API clients
src/stores/          zustand stores (player, library, device, theme)
src/theme/           colour palettes
```

## Music sources and licences

- **Free To Use** (`api.freetouse.com`) – full songs. Its free licence is for
  personal, non-commercial use and needs attribution (shown in the player).
  A commercial release needs a paid Free To Use licence.
- **iTunes Search API** – 30-second previews only, provided by Apple.
- Web builds cannot call the Free To Use API (no CORS); use a phone.
