// YouTube IFrame Player API wrapper + queue/autoplay logic.
// One persistent player instance; iframe is never recreated, only
// `loadVideoById` is called for each new track.
//
// Phase 1: wired up for direct playback from the track list (tap-to-play,
// prev/next, play/pause). Full queue-snapshot semantics, autoplay-to-next and
// error handling/skip land in Phase 3.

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

class Player {
	ready = $state(false);
	isPlaying = $state(false);
	/** @type {null | { id: string, title: string, artist: string, addedLabel: string }} */
	current = $state(null);

	/** @type {any} */
	#yt = null;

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
					},
					onStateChange: (event) => this.#handleStateChange(event),
					onError: (event) => this.#handleError(event)
				}
			});
		});
	}

	/** @param {any} event */
	#handleStateChange(event) {
		const State = window.YT.PlayerState;
		if (event.data === State.PLAYING) {
			this.isPlaying = true;
		} else if (event.data === State.PAUSED) {
			this.isPlaying = false;
		} else if (event.data === State.ENDED) {
			this.isPlaying = false;
			// Phase 3: autoplay next in queue.
		}
	}

	/** @param {any} event */
	#handleError(event) {
		// Phase 3: surface a message + Open on YouTube link + auto-skip.
		console.warn('YouTube player error', event?.data);
		this.isPlaying = false;
	}

	/** @param {{ id: string, title: string, artist: string, addedLabel: string }} track */
	play(track) {
		if (!this.ready || !this.#yt) return;
		this.current = track;
		this.#yt.loadVideoById(track.id);
	}

	togglePlayPause() {
		if (!this.#yt || !this.current) return;
		if (this.isPlaying) {
			this.#yt.pauseVideo();
		} else {
			this.#yt.playVideo();
		}
	}
}

export const player = new Player();
