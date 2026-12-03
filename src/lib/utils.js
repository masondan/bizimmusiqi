// Small shared helpers used across the app.

/**
 * Fisher-Yates shuffle. Returns a new array; does not mutate the input.
 * @template T
 * @param {T[]} input
 * @returns {T[]}
 */
export function shuffle(input) {
	const arr = [...input];
	for (let i = arr.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[arr[i], arr[j]] = [arr[j], arr[i]];
	}
	return arr;
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' });

/**
 * Format an ISO date string as "January 2026" style text (just the date part,
 * callers prepend "Added ").
 * @param {string} iso
 * @returns {string}
 */
export function formatAdded(iso) {
	return dateFormatter.format(new Date(iso));
}

/**
 * YouTube thumbnail URL for a given video ID.
 * @param {string} id
 * @returns {string}
 */
export function thumbnailUrl(id) {
	return `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
}

// Letters NFD does not decompose into a base letter + combining mark, so they
// survive the strip below unless mapped explicitly. Keys are lowercase since
// `fold()` lowercases first (so İ → i̇ → i and Ə → ə → e are already handled
// by the lowercase + strip steps, and don't need entries here).
const FOLD_REPLACEMENTS = {
	ı: 'i',
	ə: 'e',
	ß: 'ss',
	ø: 'o',
	ł: 'l'
};

/**
 * Case- and diacritic-insensitive fold for search matching (handoff section
 * 8). Lowercase, NFD-normalise, strip combining marks, then map the handful
 * of letters NFD leaves intact. Apply to both the query and the track text.
 * @param {string} input
 * @returns {string}
 */
export function fold(input) {
	if (!input) return '';
	let folded = input
		.toLowerCase()
		.normalize('NFD')
		.replace(/\p{M}/gu, '');
	for (const [from, to] of Object.entries(FOLD_REPLACEMENTS)) {
		folded = folded.split(from).join(to);
	}
	return folded;
}
