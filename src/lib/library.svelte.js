// Catalogue state: tracks, playlist selection, sort order, search and
// favourites.

import tracksData from './tracks.json';
import playlistsConfig from '../../scripts/config.json';
import { fold, formatAdded, thumbnailUrl } from './utils.js';

const [lately, piano, classical] = playlistsConfig.playlists;

/** Playlist entries for the selector, in menu order. */
export const PLAYLISTS = [
	{ id: 'all', title: 'All', shortLabel: 'All', icon: 'icon-playlist-all' },
	{ id: lately.id, title: lately.title, shortLabel: 'Have I Told You', icon: 'icon-playlist-lately' },
	{ id: piano.id, title: piano.title, shortLabel: 'Piano', icon: 'icon-playlist-piano' },
	{
		id: classical.id,
		title: classical.title,
		shortLabel: 'Candlelight Classical',
		icon: 'icon-playlist-classical'
	},
	{ id: 'favourites', title: 'Favourites', shortLabel: 'Favourites', icon: 'icon-heart-fill' }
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

const FAVOURITES_KEY = 'bizim_favourites';

/** @returns {string[]} */
function loadFavourites() {
	if (typeof localStorage === 'undefined') return [];
	try {
		const raw = localStorage.getItem(FAVOURITES_KEY);
		const parsed = raw ? JSON.parse(raw) : [];
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

/** @param {Set<string>} ids */
function saveFavourites(ids) {
	if (typeof localStorage === 'undefined') return;
	try {
		localStorage.setItem(FAVOURITES_KEY, JSON.stringify([...ids]));
	} catch {
		// Storage disabled or full: favourites just won't persist this session.
	}
}

const tracks = tracksData.tracks.map((t) => ({
	...t,
	thumbnail: thumbnailUrl(t.id),
	addedLabel: formatAdded(t.addedAt),
	foldedTitle: fold(t.title),
	foldedArtist: fold(t.artist)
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
	searchOpen = $state(false);
	searchQuery = $state('');

	/** @type {Set<string>} */
	favourites = $state(new Set(loadFavourites()));

	tracks = tracks;

	get filteredTracks() {
		let list = this.tracks;

		if (this.selectedPlaylistId === 'favourites') {
			list = list.filter((t) => this.favourites.has(t.id));
		} else if (this.selectedPlaylistId !== 'all') {
			list = list.filter((t) => t.playlists.includes(this.selectedPlaylistId));
		}

		const query = fold(this.searchQuery.trim());
		if (query) {
			list = list.filter(
				(t) => t.foldedTitle.includes(query) || t.foldedArtist.includes(query)
			);
		}

		return list;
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

	openSearch() {
		this.searchOpen = true;
	}

	closeSearch() {
		this.searchOpen = false;
		this.searchQuery = '';
	}

	/** @param {string} value */
	setSearchQuery(value) {
		this.searchQuery = value;
	}

	/** @param {string} id */
	isFavourite(id) {
		return this.favourites.has(id);
	}

	/** @param {string} id */
	toggleFavourite(id) {
		const next = new Set(this.favourites);
		if (next.has(id)) {
			next.delete(id);
		} else {
			next.add(id);
		}
		this.favourites = next;
		saveFavourites(next);
	}
}

export const library = new Library();
