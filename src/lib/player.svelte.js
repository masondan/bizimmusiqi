// YouTube IFrame Player API wrapper + queue/autoplay logic.
// One persistent player instance; iframe is never recreated, only
// `loadVideoById` is called for each new track.
//
// Phase 3: full queue-snapshot semantics (tapping a row, Play All or Shuffle
// snapshots the currently visible list as the live queue), autoplay to the
// next track on end, previous/next transport controls, and error handling
// (brief message + Open on YouTube link + auto-skip after ~2s).

/** @type {Promise<void> | null} */
let ytApiPromise = null;

/** @returns {Promise<void>} */
function loadYouTubeApi() {
	if (ytApiPromise) return ytApiPromise;
	ytApiPromise = new Promise((resolve) => {
		if (typeof window === 'undefined') return;
		if (window.YT && window.YT.Player) {
			resolve();
			return;
		}
		const previous = window.onYouTubeIframeAPIReady;
		window.onYouTubeIframeAPIReady = () => {
			previous?.();
			resolve();
		};
		const tag = document.createElement('script');
		tag.src = 'https://www.youtube.com/iframe_api';
		document.head.appendChild(tag);
	});
	return ytApiPromise;
}

const ERROR_SKIP_DELAY = 2000;

class Player {
	ready = $state(false);
	isPlaying = $state(false);
	/** @type {null | { id: string, title: string, artist: string, addedLabel: string }} */
	current = $state(null);
	/** @type {null | { message: string, youtubeUrl: string }} */
	error = $state(null);

	/** The live queue: a snapshot of whatever list was visible when playback
	 * started. Later filter/search/sort changes do not alter this. */
	/** @type {Array<{ id: string, title: string, artist: string, addedLabel: string }>} */
	queue = $state([]);
	queueIndex = $state(-1);

	/** @type {any} */
	#yt = null;
	/** @type {ReturnType<typeof setTimeout> | null} */
	#errorTimer = null;

	get hasNext() {
		return this.queueIndex > -1 && this.queueIndex < this.queue.length - 1;
	}

	get hasPrevious() {
		return this.queueIndex > 0;
	}

	/**
	 * Attach the IFrame player to the given element ID. Call once, in onMount.
	 * @param {string} elementId
	 */
	mount(elementId) {
		loadYouTubeApi().then(() => {
			this.#yt = new window.YT.Player(elementId, {
				host: 'https://www.youtube-nocookie.com',
				playerVars: {
					playsinline: 1,
					rel: 0,
					origin: location.origin
				},
				events: {
					onReady: () => {
						this.ready = true;
						// If something requested playback before the player was ready,
						// the queue/index are already set — load it now.
						if (this.queueIndex > -1) {
							this.#loadCurrent();
						}
					},
					onStateChange: (/** @type {any} */ event) => this.#handleStateChange(event),
					onError: (/** @type {any} */ event) => this.#handleError(event)
				}
			});
		});
	}

	/** @param {any} event */
	#handleStateChange(event) {
		const State = window.YT.PlayerState;
		if (event.data === State.PLAYING) {
			this.isPlaying = true;
			this.#clearErrorTimer();
			this.error = null;
		} else if (event.data === State.PAUSED) {
			this.isPlaying = false;
		} else if (event.data === State.ENDED) {
			this.isPlaying = false;
			this.#advance();
		}
	}

	/** @param {any} event */
	#handleError(event) {
		console.warn('YouTube player error', event?.data);
		this.isPlaying = false;
		const track = this.current;
		this.error = {
			message: track ? `Can't play "${track.title}"` : "Can't play this track",
			youtubeUrl: track ? `https://www.youtube.com/watch?v=${track.id}` : ''
		};
		this.#clearErrorTimer();
		this.#errorTimer = setTimeout(() => {
			this.error = null;
			this.#advance();
		}, ERROR_SKIP_DELAY);
	}

	#clearErrorTimer() {
		if (this.#errorTimer) {
			clearTimeout(this.#errorTimer);
			this.#errorTimer = null;
		}
	}

	/** Advance to the next queued track, if any; otherwise stop in place. */
	#advance() {
		if (this.hasNext) {
			this.queueIndex += 1;
			this.#loadCurrent();
		} else {
			this.isPlaying = false;
		}
	}

	#loadCurrent() {
		const track = this.queue[this.queueIndex];
		if (!track) return;
		this.current = track;
		this.#clearErrorTimer();
		this.error = null;
		if (!this.ready || !this.#yt) return;
		this.#yt.loadVideoById(track.id);
	}

	/**
	 * Snapshot `tracks` as the live queue and start playback at `startIndex`.
	 * This is how row taps, Play All and Shuffle all start playback.
	 * @param {Array<{ id: string, title: string, artist: string, addedLabel: string }>} tracks
	 * @param {number} [startIndex]
	 */
	playQueue(tracks, startIndex = 0) {
		if (!tracks.length) return;
		this.queue = [...tracks];
		this.queueIndex = Math.max(0, Math.min(startIndex, tracks.length - 1));
		this.#loadCurrent();
	}

	/**
	 * Play a single track with no further queue around it.
	 * @param {{ id: string, title: string, artist: string, addedLabel: string }} track
	 */
	play(track) {
		this.playQueue([track], 0);
	}

	next() {
		if (!this.hasNext) return;
		this.queueIndex += 1;
		this.#loadCurrent();
	}

	previous() {
		if (!this.hasPrevious) return;
		this.queueIndex -= 1;
		this.#loadCurrent();
	}

	togglePlayPause() {
		if (!this.#yt || !this.current) return;
		if (this.isPlaying) {
			this.#yt.pauseVideo();
		} else {
			this.#yt.playVideo();
		}
	}

	/** Dismiss the current error banner without waiting for the auto-skip. */
	dismissError() {
		this.#clearErrorTimer();
		this.error = null;
	}
}

export const player = new Player();
