#!/usr/bin/env node
// Plain Node 22, built-in fetch, no dependencies.
// Reads YOUTUBE_API_KEY from the environment.
// Syncs playlistItems from scripts/config.json into src/lib/tracks.json.

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, 'config.json');
const OVERRIDES_PATH = path.join(__dirname, 'overrides.json');
const OUTPUT_PATH = path.join(__dirname, '..', 'src', 'lib', 'tracks.json');

const API_KEY = process.env.YOUTUBE_API_KEY;
if (!API_KEY) {
	console.error('Missing YOUTUBE_API_KEY environment variable.');
	process.exit(1);
}

const API_BASE = 'https://www.googleapis.com/youtube/v3';

async function readJson(filePath, fallback) {
	try {
		const raw = await readFile(filePath, 'utf-8');
		return JSON.parse(raw);
	} catch (err) {
		if (err.code === 'ENOENT' && fallback !== undefined) return fallback;
		throw err;
	}
}

async function fetchJson(url) {
	const res = await fetch(url);
	if (!res.ok) {
		const body = await res.text();
		throw new Error(`YouTube API error ${res.status}: ${body}`);
	}
	return res.json();
}

/**
 * Page through playlistItems.list for a single playlist.
 * Returns raw items with videoId, title, publishedAt (added-to-playlist date).
 */
async function fetchPlaylistItems(playlistId) {
	const items = [];
	let pageToken = '';

	do {
		const url = new URL(`${API_BASE}/playlistItems`);
		url.searchParams.set('part', 'snippet');
		url.searchParams.set('maxResults', '50');
		url.searchParams.set('playlistId', playlistId);
		url.searchParams.set('key', API_KEY);
		if (pageToken) url.searchParams.set('pageToken', pageToken);

		const data = await fetchJson(url.toString());

		for (const item of data.items ?? []) {
			const snippet = item.snippet;
			if (!snippet) continue;
			const title = snippet.title ?? '';
			if (title === 'Private video' || title === 'Deleted video') continue;

			const videoId = snippet.resourceId?.videoId;
			if (!videoId) continue;

			items.push({
				videoId,
				title,
				publishedAt: snippet.publishedAt
			});
		}

		pageToken = data.nextPageToken ?? '';
	} while (pageToken);

	return items;
}

/**
 * Fetch videos.list in batches of 50 to get status (embeddable, privacyStatus).
 * Returns a Map keyed by videoId -> { embeddable, privacyStatus }.
 */
async function fetchVideoStatuses(videoIds) {
	const statusMap = new Map();
	const batchSize = 50;

	for (let i = 0; i < videoIds.length; i += batchSize) {
		const batch = videoIds.slice(i, i + batchSize);
		const url = new URL(`${API_BASE}/videos`);
		url.searchParams.set('part', 'status');
		url.searchParams.set('id', batch.join(','));
		url.searchParams.set('key', API_KEY);

		const data = await fetchJson(url.toString());

		for (const item of data.items ?? []) {
			statusMap.set(item.id, {
				embeddable: item.status?.embeddable === true,
				privacyStatus: item.status?.privacyStatus
			});
		}
	}

	return statusMap;
}

/**
 * Strip trailing bracketed noise such as (Official Video), [Official Music Video],
 * (Official Audio), (Lyrics).
 */
function cleanTitle(rawTitle) {
	let title = rawTitle.trim();
	// Repeatedly strip trailing bracketed noise segments, tolerating trailing
	// decorative characters (emoji, musical notes, stray punctuation) after the
	// closing bracket.
	const noisePattern =
		/[\s]*[([][^()[\]]*?(official|lyrics|audio|video|music video|hd|4k|visualizer)[^()[\]]*?[)\]][\s\p{Emoji_Presentation}\p{S}\p{P}]*$/iu;

	let prev;
	do {
		prev = title;
		title = title.replace(noisePattern, '').trim();
	} while (title !== prev && title.length > 0);

	return title;
}

/**
 * Split on the first spaced hyphen (" - "), not a bare "-", so names like
 * "Jean-Michel Jarre" survive. Returns { artist, title }.
 */
function parseArtistTitle(cleanedTitle) {
	const sepIndex = cleanedTitle.indexOf(' - ');
	if (sepIndex === -1) {
		return { artist: '', title: cleanedTitle };
	}
	const artist = cleanedTitle.slice(0, sepIndex).trim();
	const title = cleanedTitle.slice(sepIndex + 3).trim();
	return { artist, title };
}

function applyOverride(videoId, parsed, overrides) {
	const override = overrides[videoId];
	if (!override) return parsed;
	return {
		artist: override.artist ?? parsed.artist,
		title: override.title ?? parsed.title
	};
}

async function main() {
	const config = await readJson(CONFIG_PATH);
	const overrides = await readJson(OVERRIDES_PATH, {});

	// 1. Fetch playlist items for every configured playlist.
	const perPlaylistItems = new Map(); // playlistId -> raw items

	for (const playlist of config.playlists) {
		console.log(`Fetching playlist items: ${playlist.title} (${playlist.id})`);
		const items = await fetchPlaylistItems(playlist.id);
		perPlaylistItems.set(playlist.id, items);
		console.log(`  -> ${items.length} items (after dropping private/deleted)`);
	}

	// Collect the set of unique video IDs across all playlists.
	const allVideoIds = new Set();
	for (const items of perPlaylistItems.values()) {
		for (const item of items) allVideoIds.add(item.videoId);
	}

	// 3. Fetch video statuses in batches of 50.
	console.log(`Fetching status for ${allVideoIds.size} unique videos...`);
	const statusMap = await fetchVideoStatuses([...allVideoIds]);

	// 4. Merge by video ID: build track records, keep only embeddable public/unlisted.
	const trackMap = new Map(); // videoId -> track

	for (const [playlistId, items] of perPlaylistItems.entries()) {
		for (const item of items) {
			const status = statusMap.get(item.videoId);
			if (!status) continue; // video.list didn't return it (deleted/private at API level)
			if (!status.embeddable) continue;
			if (status.privacyStatus !== 'public' && status.privacyStatus !== 'unlisted') continue;

			const existing = trackMap.get(item.videoId);

			if (existing) {
				if (!existing.playlists.includes(playlistId)) {
					existing.playlists.push(playlistId);
				}
				// addedAt is the earliest date across playlists.
				if (new Date(item.publishedAt) < new Date(existing.addedAt)) {
					existing.addedAt = item.publishedAt;
				}
			} else {
				// 5. Clean the title.
				const cleaned = cleanTitle(item.title);
				// 6. Parse the artist.
				const parsed = parseArtistTitle(cleaned);
				// 7. Apply overrides.
				const final = applyOverride(item.videoId, parsed, overrides);

				trackMap.set(item.videoId, {
					id: item.videoId,
					title: final.title,
					artist: final.artist,
					playlists: [playlistId],
					addedAt: item.publishedAt
				});
			}
		}
	}

	// 8. Sort by addedAt descending (newest first).
	const tracks = [...trackMap.values()].sort(
		(a, b) => new Date(b.addedAt) - new Date(a.addedAt)
	);

	const newData = { tracks };
	const existingData = await readJson(OUTPUT_PATH, null);

	const changed =
		!existingData || JSON.stringify(existingData.tracks) !== JSON.stringify(newData.tracks);

	if (!changed) {
		console.log('No track changes detected. tracks.json left untouched.');
		return;
	}

	const output = {
		updated: new Date().toISOString(),
		tracks
	};

	await writeFile(OUTPUT_PATH, JSON.stringify(output, null, 2) + '\n', 'utf-8');
	console.log(`Wrote ${tracks.length} tracks to ${path.relative(process.cwd(), OUTPUT_PATH)}`);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
