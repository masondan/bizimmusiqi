// Catalogue state: tracks, playlist selection and sort order.
// Phase 1: read-only browsing only (no search, no favourites yet).

import tracksData from './tracks.json';
import playlistsConfig from '../../scripts/config.json';
import { formatAdded, thumbnailUrl } from './utils.js';

const [lately, piano, classical] = playlistsConfig.playlists;

/** Playlist entries for the selector, in menu order. */
export const PLAYLISTS = [
	{ id: 'all', title: 'All', shortLabel: 'All', icon: 'icon-playlist-all' },
	{ id: lately.id, title: lately.title, shortLabel: 'Have I Told You', icon: 'icon-playlist-lately' },
	{ id: piano.id, title: piano.title, shortLabel: 'Piano', icon: 'icon-playlist-piano' },
	{
		id: classical.id,
		title: classical.title,
		shortLabel: 'Classical',
		icon: 'icon-playlist-classical'
	}
];

/** @param {string} id */
export function getPlaylistById(id) {
	return PLAYLISTS.find((p) => p.id === id) ?? PLAYLISTS[0];
}

export const SORT_OPTIONS = [
	{ id: 'newest', label: 'Newest first' },
	{ id: 'oldest', label: 'Oldest first' },
	{ id: 'az', label: 'A–Z' },
	{ id: 'za', label: 'Z–A' }
];

const tracks = tracksData.tracks.map((t) => ({
	...t,
	thumbnail: thumbnailUrl(t.id),
	addedLabel: formatAdded(t.addedAt)
}));

/**
 * @param {{ title: string }} a
 * @param {{ title: string }} b
 */
function titleCompare(a, b) {
	return a.title.localeCompare(b.title, 'en', { sensitivity: 'base' });
}

/** @param {string} iso */
function toTime(iso) {
	return new Date(iso).getTime();
}

class Library {
	selectedPlaylistId = $state('all');
	sortOrder = $state('newest');

	tracks = tracks;

	get filteredTracks() {
		if (this.selectedPlaylistId === 'all') return this.tracks;
		return this.tracks.filter((t) => t.playlists.includes(this.selectedPlaylistId));
	}

	get visibleTracks() {
		const list = [...this.filteredTracks];
		switch (this.sortOrder) {
			case 'oldest':
				return list.sort((a, b) => toTime(a.addedAt) - toTime(b.addedAt));
			case 'az':
				return list.sort(titleCompare);
			case 'za':
				return list.sort((a, b) => titleCompare(b, a));
			case 'newest':
			default:
				return list.sort((a, b) => toTime(b.addedAt) - toTime(a.addedAt));
		}
	}

	get selectedPlaylist() {
		return getPlaylistById(this.selectedPlaylistId);
	}

	/** @param {string} id */
	selectPlaylist(id) {
		this.selectedPlaylistId = id;
	}

	/** @param {string} id */
	setSortOrder(id) {
		this.sortOrder = id;
	}
}

export const library = new Library();
