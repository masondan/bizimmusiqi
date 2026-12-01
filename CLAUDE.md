# CLAUDE.md — Bizim Musiqi conventions

- SvelteKit with Svelte 5 (runes), `@sveltejs/adapter-static`, `export const prerender = true`
- Node 22 LTS (`.nvmrc`; `NODE_VERSION=22` set in Cloudflare Pages)
- Hosting: GitHub → Cloudflare Pages (build command `npm run build`, output directory `build`)
- Plain CSS with custom properties. No Tailwind, no component libraries.
- British English everywhere (Favourites, Catalogue, dates as `January 2026`)
- Format dates with `new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })`
- No `navigator.mediaSession`, no lock-screen controls, no offline playback
- Out of scope: local/personal playlists, artist browser, year/month filters, audio-only mode, iOS splash screens, UI libraries

See `bizim-handoff.md` for the full project spec.
