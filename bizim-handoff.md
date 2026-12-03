layout# Project Handoff: Bizim Musiqi (SvelteKit PWA)

## 0. Status and checkpoints (read this first)

**Current status (as of 2026-12-03):**

- GitHub repo created and pushed: [`masondan/bizimmusiqi`](https://github.com/masondan/bizimmusiqi)
- YouTube Data API v3 key stored as the GitHub repository secret `YOUTUBE_API_KEY`
- Checkpoints 1 and 2 complete: player spike deployed and verified; sync script running daily with 247 tracks synced
- Checkpoint 3 Phase 1 complete: layout skeleton, Header, Stage, FilterStrip, TrackList built and tested on real data. Playlist selector and sort dropdowns wired and working.
- Checkpoint 3 Phase 2 implemented: search (expanding header field, `fold()` helper for diacritic/case-insensitive match on title+artist), favourites (heart toggle on each row, persisted to `localStorage` under `bizim_favourites`, `Favourites` added as a playlist/filter option in the selector). Build verified green and manually tested.
- Checkpoint 3 Phase 3 implemented in `src/lib/player.svelte.js`: tapping a row, `Play All` and `Shuffle` all call `player.playQueue(tracks, startIndex)`, which snapshots the currently visible (filtered/sorted) list as the live queue — later filter/search/sort changes no longer affect it. On `ENDED`, the player auto-advances to the next queued track and stops cleanly at the end of the queue. Previous/next transport buttons in `Stage.svelte` are wired and disabled at the queue edges. On a player error, a banner overlays the stage with a message and an **Open on YouTube** link, and auto-skips to the next track after ~2 seconds (`dismissError()` also lets it be cleared early, though no UI calls it yet). Build verified green. **Needs manual device testing** (full playback loop, autoplay, forced error e.g. a non-embeddable video, prev/next at queue edges) before marking complete.
- **Checkpoint 4 Phase 1 (Header polish):** Header background changed to `--bg` (cobalt `#3B63D1`, matching the track-count/sort/Play All/Shuffle bar). Playlist selector button now uses `--row` background with white text (matching Sort/Play All/Shuffle buttons). Search icon enlarged to 44×44px tap target with 22px icon. Logo replaced: `static/logo.svg` now contains an optimised vector trace of the ballet pointe shoes mark (6.5KB SVG, white fill for cobalt background, scales crisply). Build verified green.
- Ready to test header on device, then continue Checkpoint 4 (PWA polish: manifest, icons, service worker, install test)

**Playlist IDs (public/unlisted, ready to use):**

| Playlist | ID |
| --- | --- |
| Have I Told You Lately | `PL4kmMSdcHhA-qYroggLsBJmugL9wf9Qnp` |
| Piano Perfection | `PL4kmMSdcHhA9h3Vz6JNyBQZo_hTMb1q1Z` |
| We 💙 Classical | `PL4kmMSdcHhA-vaobKp7JH9t373pCa6wld` |

**Checkpoints** (matches the build order in section 12):

- [x] **Checkpoint 1 — Player spike:** minimal page with a few hard-coded video IDs, deployed to Cloudflare Pages, verified on local dev and on Android (tap-to-play, autoplay to next, transport controls). SvelteKit 5 + adapter-static scaffolded as part of this step.
- [x] **Checkpoint 2 — Sync script:** `scripts/sync.js` run against the three real playlist IDs above via GitHub Actions; 247 tracks synced. `tracks.json` reviewed for bad artist/title parsing; 28 overrides added to `scripts/overrides.json` for swapped artist/title order and a title-cleaning regex bug (trailing emoji) fixed in the script itself.
- [ ] **Checkpoint 3 — UI (in three phases):** full layout, search, playlist selector, sort, favourites, queue, built against the real synced data.
  - [x] **Phase 1:** Layout skeleton + Header + Stage + FilterStrip + TrackList (read-only). Playlist selector and sort dropdowns wired. No search, no queue, no favourites. Goal: verify layout, scrolling, player integration, and styling on real data. ✅ Complete.
  - [x] **Phase 2:** Search + Favourites (heart toggle, localStorage, filter as "Favourites" playlist). Goal: verify search feels responsive, favourites persist across sessions. ✅ Complete.
  - [ ] **Phase 3:** Queue logic, autoplay, error handling, final polish. Goal: verify full playback loop end-to-end. **← Needs manual device testing.**
- [ ] **Checkpoint 4 — PWA polish:** manifest, icons, service worker, install tested on iOS and Android.

**For a new agent starting Checkpoint 3 Phase 1:** The sync is complete with 247 real tracks in `src/lib/tracks.json`. Icons are in `src/lib/icons/`. Build the layout and components top-to-bottom: Header, Stage, FilterStrip, TrackList. Wire up playlist selector and sort dropdowns. Test on real devices after each phase.

## 1. Goal

Replace the *Bizim Musiqi* Google Site (<https://sites.google.com/view/bizimmusiqi/home>) with a minimalist, fast, mobile-first PWA shared by two people. Content comes from three existing YouTube playlists. Everything is static: no backend, no accounts.

**Principles:** radical simplicity, lyric visibility, one-handed use. When in doubt, leave it out.

**Out of scope for v1 (do not build):** local/personal playlists, artist browsing/selector (reserved as a possible future feature), year/month filters, audio-only mode, lock-screen/MediaSession controls, iOS splash screens, offline playback, UI libraries.

## 2. Stack and conventions

- SvelteKit with Svelte 5 (runes), `@sveltejs/adapter-static`, `export const prerender = true`
- Node 22 LTS (add `.nvmrc`; set `NODE_VERSION=22` in Cloudflare Pages)
- Hosting: GitHub to Cloudflare Pages (build command `npm run build`, output directory `build`)
- Plain CSS with custom properties. No Tailwind, no component libraries.
- British English everywhere (Favourites, Catalogue, dates as `January 2026`)
- Format dates with `new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })`
- Add a short `CLAUDE.md` to the repo recording the above

## 3. Colour and type

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#3B63D1` | App background (cobalt) |
| `--surface` | `#D4E1F7` | Sticky header, active pill |
| `--navy` | `#0B0B60` | Text on `--surface`, transport bar |
| `--row` | `rgba(11, 11, 96, 0.25)` | Track row backing |
| `--text` | `#FFFFFF` | Titles on cobalt |
| `--text-muted` | `#E6EDFB` | Subtitles on cobalt (lighter than the old `#D4E1F7` for AA contrast) |

- Typeface: system font stack only (`system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`). No web fonts, no CDN.
- Set `html, body` background to `--bg` so there is no white flash on launch.
- `theme_color` and `background_color` in the manifest are both `#3B63D1`.

## 4. Layout (single screen, mobile first)

Top to bottom:

1. **Sticky header** (`--bg` cobalt), one compact row that does not change layout when playback starts:
    - Left: small logo mark (`static/logo.svg`, ballet pointe shoes vector). No wordmark text.
    - Right: compact playlist selector button and search icon.
    - Playlist selector button shows the icon for the currently selected playlist and a short label (e.g. `All`, `Have I Told You`, `Piano`, `Classical`, `Favourites`), plus a chevron. Selecting a playlist changes the button identity. Button uses `--row` background with white text, matching the Sort/Play All/Shuffle buttons.
    - Tapping the selector opens a floating dropdown menu anchored beneath it, overlaying the content (never pushing/reflowing the page). Menu choices, with their full names and playlist icons: `All`, `Have I Told You Lately`, `Piano Perfection`, `We 💙 Classical`, `Favourites`. Highlight the selected item. Close the menu after selection or when tapping outside.
    - Search is represented by an icon (22px, 44×44px tap target), not a permanently visible input. Tapping it expands a search field in-place temporarily; allow clearing the query and collapsing search again. Search does not change the permanent header structure.
    - No gear icon or bottom navigation.
2. **Stage (only while a track is loaded):** sticky 16:9 YouTube player directly under the header. When nothing has been played, the stage does not exist and the list moves up. No hero banner.
3. **Slim transport bar** (`--navy`, only with the stage): previous, play/pause, next controls aligned left; now-playing title and `Added {month year}` aligned right in a two-line block. Right-align the track information. Keep the title more prominent than the date. Date format, e.g. `Added January 2026`.
4. **Catalogue control bar** (beneath the stage/transport when present; otherwise directly below the header; scrolls with the page):
   - Track count.
   - Sort dropdown button using the owner-supplied `icon-sort.svg`, followed by the label `Sort` and a chevron. Dropdown options: `Newest first` (default), `Oldest first`, `A–Z`, `Z–A`. Mark the selected option with a tick. Do not change the compact button label to show the selected order.
   - `Play All` (`play` icon) and `Shuffle` (`shuffle` icon).
   - No `Clear` control. Users manage favourites by toggling hearts on individual tracks.
   - Play All and Shuffle operate on the currently visible catalogue (after playlist and search filtering, and in the chosen sort order).
5. **Track list:** lightweight rows, no iframes.
   - Left: 48x48 square thumbnail (`object-fit: cover`). While that track is playing, replace it with CSS-only animated equaliser bars (no file).
   - Centre: song title (white, 15px, semibold) and artist (muted, 13px). Do not show the added date on individual track cards.
   - Right: heart (`heart-line` / `heart-fill`) toggling a favourite.
   - Tapping the row plays it.

Playlist selection, search and favourites filtering combine as applicable. Favourites is a playlist/filter option like any other. Sort applies to the currently visible list.

## 5. Icons

### In-app UI icons (already made by the owner)

Place in `src/lib/icons/`. Use the owner-supplied icons where applicable, including:

`icon-chevron-down.svg`, `icon-skip-back.svg`, `icon-search.svg`, `icon-skip-forward.svg`, `icon-heart-line.svg`, `icon-shuffle.svg`, `icon-heart-fill.svg`, `icon-play.svg`, `icon-close.svg`, `icon-pause.svg`, `icon-sort.svg`, `icon-playlist-all.svg`, `icon-playlist-lately.svg`, `icon-playlist-piano.svg`, `icon-playlist-classical.svg`

- Build one `Icon.svelte` that imports these with `?raw` and renders them inline so they inherit `currentColor`. If the SVGs have hard-coded black fills, normalise them to `currentColor` once.
- Use `icon-sort.svg` for the sort dropdown button (not the old sliders/equalizer glyph).
- Use the four playlist-specific icons (`icon-playlist-all.svg`, `icon-playlist-lately.svg`, `icon-playlist-piano.svg`, `icon-playlist-classical.svg`) in the playlist selector and its dropdown where appropriate. Use the heart icon for Favourites.
- `icon-chevron-down.svg` is used for the playlist selector and sort dropdown.

## 6. Data

### Config

`scripts/config.json` holds the three public/unlisted playlist IDs and their display names:

```json
{
  "playlists": [
    { "id": "PL_ID_1", "title": "Have I Told You Lately" },
    { "id": "PL_ID_2", "title": "Piano Perfection" },
    { "id": "PL_ID_3", "title": "We 💙 Classical" }
  ]
}
```

(The owner will supply the real IDs.) Playlists must be **public or unlisted** so the API can read them.

### Output: `src/lib/tracks.json`

Generated by the sync script and **imported at build time** (`import tracks from '$lib/tracks.json'`). It is not fetched at runtime, so there is no loading state and every deploy carries its own data. Newest first.

```json
{
  "updated": "2026-11-30T17:14:00Z",
  "tracks": [
    {
      "id": "yt_video_id",
      "title": "The Beautiful Blue Danube",
      "artist": "André Rieu",
      "playlists": ["PL_ID_3"],
      "addedAt": "2025-03-14T10:00:00Z"
    }
  ]
}
```

Nothing else is stored. Derive at runtime: thumbnail `https://i.ytimg.com/vi/{id}/mqdefault.jpg`, formatted date, playlist name (looked up from the config).

### Sync script: `scripts/sync.js`

Plain Node 22, using the built-in `fetch`, with no dependencies. Reads `YOUTUBE_API_KEY` from the environment.

1. For each playlist, page through `playlistItems.list` (`part=snippet`, `maxResults=50`). Take `resourceId.videoId`, `title`, and **`snippet.publishedAt` as the added date** (when it was added to the playlist, not the video's upload date).
2. Drop items titled `Private video` or `Deleted video`.
3. Fetch `videos.list` (`part=status`, batches of 50). **Keep only videos with `status.embeddable === true`** and a privacy status of `public` or `unlisted`.
4. Merge by video ID. A video in several playlists becomes one track with `playlists: [...]`; `addedAt` is the earliest date.
5. **Clean the title:** strip trailing bracketed noise such as `(Official Video)`, `[Official Music Video]`, `(Official Audio)`, `(Lyrics)`.
6. **Parse the artist:** split on the **first spaced hyphen** (`" - "`), not a bare `-`, so names like "Jean-Michel Jarre" survive. Artist is the left side, title the right. If there is no `" - "`, leave `artist` as an empty string and use the whole cleaned title.
7. Apply `scripts/overrides.json` (an object keyed by video ID, `{ "title": "...", "artist": "..." }`, either field optional) for anything the parser gets wrong.
8. Write `src/lib/tracks.json`, sorted by `addedAt` descending. Write the file only if the track data changed (ignore the `updated` timestamp when comparing).

### Sync workflow: `.github/workflows/sync.yml`

- Triggers: `schedule` (daily) and `workflow_dispatch` (manual run button)
- Steps: checkout, Node 22, `node scripts/sync.js` with `YOUTUBE_API_KEY` from a GitHub repository secret
- Commit and push `src/lib/tracks.json` **only if it changed**. The push triggers a Cloudflare Pages rebuild.
- Known quirk: GitHub may disable scheduled workflows after 60 days of repository inactivity. If that happens, re-enable it from the Actions tab.

## 7. Player

- Use the **YouTube IFrame Player API** with **one persistent player instance**. Never recreate the iframe; call `loadVideoById` for each new track. Load the API script client-side (in `onMount`).
- Use `host: 'https://www.youtube-nocookie.com'`, `playerVars: { playsinline: 1, rel: 0, origin: location.origin }`.
- Native YouTube controls stay visible so lyrics and seeking work normally.
- **Queue:** tapping a row snapshots the currently visible (filtered, sorted) list as the queue and starts at that row. Later filter, search or sort changes do **not** alter the live queue. `Play All` queues the visible list from the top. `Shuffle` shuffles a copy of the visible list (Fisher-Yates) and starts it.
- When a track ends, **autoplay the next track** in the queue. At the end of the queue, stop and keep the stage open.
- **Errors:** on a player error (for example, embedding disabled), show a brief message with an **Open on YouTube** link and automatically skip to the next track after about 2 seconds.
- The stage unmounts nothing while playing: it only becomes visible once a track is loaded and stays sticky under the header.
- Do **not** implement `navigator.mediaSession` or promise lock-screen or background playback. Cross-origin iframe audio can't be controlled reliably, and iOS typically pauses it when the screen locks.

## 8. Search

- Case-insensitive and diacritic-insensitive, matching title and artist.
- Write one small `fold()` helper: lowercase, `normalize('NFD')`, strip combining marks (`/\p{M}/gu`), then map the letters NFD does not decompose: `ı`→`i`, `İ`→`i`, `ə`→`e`, `Ə`→`e`, `ß`→`ss`, `ø`→`o`, `ł`→`l`. Fold both the query and the track text with the same function.
- Filter as the user types, with no debounce needed at this size.

## 9. Favourites

- Stored in `localStorage` under `bizim_favourites` as a JSON array of video IDs, wrapped in try/catch.
- Per device only. Note: on iOS an installed PWA and Safari have **separate** storage, so favourites should be made inside the installed app.

## 10. Service worker and offline

- Use SvelteKit's native `src/service-worker.js` (no plugin). Precache `build` and `files` from `$service-worker`; serve them cache-first and clean up old caches on activate.
- The app shell and `tracks.json` (bundled) therefore load offline. Playback and thumbnails need the network. This is fine.

## 11. Project structure

```text
bizimmusiqi/
├── .github/workflows/sync.yml
├── .nvmrc
├── CLAUDE.md
├── HANDOFF.md
├── scripts/
│   ├── config.json
│   ├── overrides.json
│   └── sync.js
├── static/
    │   ├── logo.svg                      # ballet pointe shoes vector (6.5KB, white fill)
    │   ├── manifest.webmanifest
    │   └── (generated PWA icons, favicon)
└── src/
    ├── app.html
    ├── service-worker.js
    ├── lib/
    │   ├── tracks.json               # generated
    │   ├── icons/                    # the 11 owner-supplied SVGs
    │   ├── library.svelte.js         # search, pills, sort, favourites
    │   ├── player.svelte.js          # IFrame API, queue, errors
    │   └── components/
    │       ├── Icon.svelte
    │       ├── Header.svelte
    │       ├── Stage.svelte          # player + slim transport bar
    │       ├── FilterStrip.svelte
    │       └── TrackList.svelte
    └── routes/
        ├── +layout.svelte            # global CSS tokens
        └── +page.svelte
```

## 12. Build order

1. **Player spike first.** One minimal page, deployed to Cloudflare Pages, with a few hard-coded video IDs. Verify on both users' real phones: tap-to-play, autoplay to the next track, a non-embeddable video erroring cleanly, and behaviour with the screen locked. ✅ Done.
2. **Sync script** against the three real playlists. Review the generated `tracks.json` for bad artist/title parsing and add overrides. ✅ Done (247 tracks, 28 overrides).
3. **UI** on that real data (in three phases):
   - **Phase 1:** Layout skeleton + Header + Stage + FilterStrip + TrackList (read-only). Wire playlist selector and sort dropdowns. Test layout and scrolling. ✅ Done.
   - **Phase 2:** Search box + Favourites (heart toggle, localStorage, filter as a playlist). Test filtering and persistence. ✅ Done.
   - **Phase 3:** Queue logic + autoplay + error handling. Test full playback end-to-end. ✅ Implemented, needs device testing.
4. **PWA polish:** manifest, icons, service worker, install test on iOS and Android.

## 13. Prerequisites from the owner

- A YouTube Data API v3 key, stored as the GitHub secret `YOUTUBE_API_KEY`
- The three playlist IDs (all set to public or unlisted)
- The 11 icon SVGs placed in `src/lib/icons/`
- ✅ Final logo (ballet pointe shoes) received, optimised, and deployed to `static/logo.svg`. PWA icons will be regenerated during Checkpoint 4 PWA polish.
