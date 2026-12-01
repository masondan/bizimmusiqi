<script>
	import { onMount } from 'svelte';

	// Checkpoint 1 — player spike.
	// Real video IDs pulled from the three live playlists, for genuine testing.
	const queue = [
		{ id: 'mFWQgxXM_b8', title: 'We 💙 Classical #1' },
		{ id: 'vqvRaXylCfw', title: 'We 💙 Classical #2' },
		{ id: 'eAR_Ff5A8Rk', title: 'Have I Told You Lately #1' },
		{ id: 'aWySVIak-UU', title: 'Have I Told You Lately #2' },
		{ id: 'IS30yphoy50', title: 'Piano Perfection #1' },
		{ id: 'eadBvlikQXs', title: 'Piano Perfection #2' }
	];

	let player = $state(null);
	let currentIndex = $state(-1);
	let isPlaying = $state(false);
	let errorMessage = $state('');
	let errorVideoId = $state('');
	let playerReady = $state(false);

	let errorTimer;

	function loadYouTubeApi() {
		return new Promise((resolve) => {
			if (window.YT && window.YT.Player) {
				resolve();
				return;
			}
			const tag = document.createElement('script');
			tag.src = 'https://www.youtube.com/iframe_api';
			document.head.appendChild(tag);
			window.onYouTubeIframeAPIReady = () => resolve();
		});
	}

	onMount(() => {
		loadYouTubeApi().then(() => {
			player = new window.YT.Player('yt-player', {
				host: 'https://www.youtube-nocookie.com',
				playerVars: {
					playsinline: 1,
					rel: 0,
					origin: location.origin
				},
				events: {
					onReady: () => {
						playerReady = true;
					},
					onStateChange: handleStateChange,
					onError: handleError
				}
			});
		});

		return () => {
			clearTimeout(errorTimer);
		};
	});

	function handleStateChange(event) {
		// 0 = ended, 1 = playing, 2 = paused
		if (event.data === window.YT.PlayerState.PLAYING) {
			isPlaying = true;
			errorMessage = '';
		} else if (event.data === window.YT.PlayerState.PAUSED) {
			isPlaying = false;
		} else if (event.data === window.YT.PlayerState.ENDED) {
			isPlaying = false;
			playNext();
		}
	}

	function handleError(event) {
		// 2 = invalid param, 5 = HTML5 error, 100 = not found, 101/150 = not embeddable
		const code = event.data;
		const track = queue[currentIndex];
		errorVideoId = track ? track.id : '';
		if (code === 101 || code === 150) {
			errorMessage = 'This video cannot be played here.';
		} else if (code === 100) {
			errorMessage = 'This video is unavailable.';
		} else {
			errorMessage = 'Playback error.';
		}
		isPlaying = false;
		clearTimeout(errorTimer);
		errorTimer = setTimeout(() => {
			playNext();
		}, 2000);
	}

	function playTrack(index) {
		if (!playerReady) return;
		currentIndex = index;
		errorMessage = '';
		player.loadVideoById(queue[index].id);
	}

	function playNext() {
		const next = currentIndex + 1;
		if (next < queue.length) {
			playTrack(next);
		} else {
			currentIndex = -1;
			isPlaying = false;
		}
	}

	function playPrev() {
		const prev = currentIndex - 1;
		if (prev >= 0) {
			playTrack(prev);
		}
	}

	function togglePlayPause() {
		if (!player) return;
		if (isPlaying) {
			player.pauseVideo();
		} else {
			player.playVideo();
		}
	}
</script>

<div class="spike">
	<h1>Checkpoint 1 — Player spike</h1>
	<p class="hint">Tap a track to play. Ends autoplay to the next. Errors show briefly then skip.</p>

	<div class="stage">
		<div id="yt-player"></div>
	</div>

	{#if errorMessage}
		<div class="error-banner">
			<span>{errorMessage}</span>
			<a href="https://www.youtube.com/watch?v={errorVideoId}" target="_blank" rel="noopener">
				Open on YouTube
			</a>
		</div>
	{/if}

	<div class="transport">
		<button onclick={playPrev} disabled={currentIndex <= 0}>⏮ Prev</button>
		<button onclick={togglePlayPause} disabled={currentIndex < 0}>
			{isPlaying ? '⏸ Pause' : '▶ Play'}
		</button>
		<button onclick={playNext} disabled={currentIndex < 0 || currentIndex >= queue.length - 1}>
			Next ⏭
		</button>
	</div>

	<ul class="track-list">
		{#each queue as track, i}
			<li class:active={i === currentIndex}>
				<button onclick={() => playTrack(i)}>
					{i === currentIndex && isPlaying ? '🔊' : '▶'}
					{track.title}
					<span class="id">({track.id})</span>
				</button>
			</li>
		{/each}
	</ul>
</div>

<style>
	.spike {
		max-width: 480px;
		margin: 0 auto;
		padding: 1rem;
	}

	h1 {
		font-size: 1.1rem;
	}

	.hint {
		color: var(--text-muted);
		font-size: 0.85rem;
	}

	.stage {
		position: sticky;
		top: 0;
		background: #000;
		aspect-ratio: 16 / 9;
		width: 100%;
		margin-bottom: 0.75rem;
	}

	.stage :global(iframe) {
		width: 100%;
		height: 100%;
	}

	.error-banner {
		background: var(--row);
		color: var(--text);
		padding: 0.5rem 0.75rem;
		border-radius: 8px;
		margin-bottom: 0.75rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.85rem;
	}

	.error-banner a {
		color: var(--surface);
		white-space: nowrap;
	}

	.transport {
		display: flex;
		gap: 0.5rem;
		background: var(--navy);
		padding: 0.5rem;
		border-radius: 8px;
		margin-bottom: 1rem;
	}

	.transport button {
		flex: 1;
		padding: 0.5rem;
		background: transparent;
		color: var(--text);
		border: 1px solid var(--surface);
		border-radius: 6px;
	}

	.transport button:disabled {
		opacity: 0.4;
	}

	.track-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.track-list li.active button {
		background: var(--row);
	}

	.track-list button {
		width: 100%;
		text-align: left;
		padding: 0.6rem 0.75rem;
		background: transparent;
		color: var(--text);
		border: none;
		border-radius: 8px;
		font-size: 0.95rem;
	}

	.track-list .id {
		color: var(--text-muted);
		font-size: 0.75rem;
	}
</style>
