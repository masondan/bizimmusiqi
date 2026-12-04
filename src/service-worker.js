// SvelteKit native service worker (no plugin).
// Precaches the built app shell and static files so the app loads offline.
// Playback and thumbnails still require the network.

/// <reference types="@sveltejs/kit" />
/// <reference no-default-lib="true"/>
/// <reference lib="esnext" />
/// <reference lib="webworker" />

import { assets, immutable, prerendered } from '$app/manifest';
import { version } from '$app/env';
import { asset, resolve } from '$app/paths';

/** @type {ServiceWorkerGlobalScope} */
const sw = /** @type {any} */ (self);

const CACHE_NAME = `bizim-cache-${version}`;

// `immutable` = hashed build output (JS/CSS), safe to cache forever.
// `assets` = everything in `static/` (icons, manifest, images, etc).
// `prerendered` = prerendered page routes (e.g. the app shell at `/`).
const ASSETS = [
	...immutable.map((entry) => resolve(/** @type {any} */ (entry.path))),
	...assets.map((entry) => asset(entry.path)),
	...prerendered.map((entry) => resolve(/** @type {any} */ (entry.path)))
];

sw.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(CACHE_NAME)
			.then((cache) => cache.addAll(ASSETS))
			.then(() => sw.skipWaiting())
	);
});

sw.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) =>
				Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
			)
			.then(() => sw.clients.claim())
	);
});

// Cache-first for everything we precached; otherwise fall through to the
// network (this covers YouTube thumbnails, the IFrame API, and playback,
// none of which should be cached).
sw.addEventListener('fetch', (event) => {
	if (event.request.method !== 'GET') return;

	const url = new URL(event.request.url);
	if (url.origin !== location.origin) return;

	event.respondWith(
		caches.match(event.request).then((cached) => {
			if (cached) return cached;
			return fetch(event.request);
		})
	);
});
