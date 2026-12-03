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
