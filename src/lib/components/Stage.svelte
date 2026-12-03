<script>
	import { onMount } from 'svelte';
	import Icon from './Icon.svelte';
	import { player } from '../player.svelte.js';

	onMount(() => {
		player.mount('yt-player');
	});
</script>

<!--
	The #yt-player element must never be created/destroyed by Svelte, since the
	YouTube IFrame API attaches directly to this DOM node and the component
	only ever calls loadVideoById afterwards. So there is a single markup
	block here at all times; only CSS visibility changes depending on whether
	a track is loaded.
-->
<div class="stage-wrap" class:is-active={player.current}>
	<div class="stage">
		<div id="yt-player"></div>

		{#if player.error}
			<div class="error-banner">
				<span class="error-message">{player.error.message}</span>
				<a
					class="error-link"
					href={player.error.youtubeUrl}
					target="_blank"
					rel="noopener noreferrer"
				>
					Open on YouTube
				</a>
			</div>
		{/if}
	</div>
</div>

{#if player.current}
	<div class="transport">
		<div class="controls">
			<button
				class="transport-btn"
				aria-label="Previous"
				disabled={!player.hasPrevious}
				onclick={() => player.previous()}
			>
				<Icon name="icon-skip-back" size={30} />
			</button>
			<button
				class="transport-btn play"
				aria-label={player.isPlaying ? 'Pause' : 'Play'}
				onclick={() => player.togglePlayPause()}
			>
				<Icon name={player.isPlaying ? 'icon-pause' : 'icon-play'} size={26} />
			</button>
			<button
				class="transport-btn"
				aria-label="Next"
				disabled={!player.hasNext}
				onclick={() => player.next()}
			>
				<Icon name="icon-skip-forward" size={30} />
			</button>
		</div>

		<div class="now-playing">
			<div class="title">{player.current.title}</div>
			<div class="added">Added {player.current.addedLabel}</div>
		</div>
	</div>
{/if}

<style>
	.stage-wrap {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		opacity: 0;
		pointer-events: none;
	}

	.stage-wrap.is-active {
		position: sticky;
		top: 52px;
		z-index: 20;
		width: auto;
		height: auto;
		overflow: visible;
		opacity: 1;
		pointer-events: auto;
		background: #000;
	}

	.stage {
		position: relative;
		width: 100%;
		aspect-ratio: 16 / 9;
		background: #000;
	}

	.stage :global(iframe) {
		width: 100%;
		height: 100%;
		display: block;
		border: none;
	}

	.error-banner {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.6rem;
		padding: 1rem;
		background: rgba(11, 11, 96, 0.9);
		color: var(--text);
		text-align: center;
	}

	.error-message {
		font-size: 0.9rem;
		font-weight: 600;
	}

	.error-link {
		color: var(--text);
		text-decoration: underline;
		font-size: 0.85rem;
	}

	.transport {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 25;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		background: var(--navy);
		color: var(--text);
		padding: 0.5rem 0.75rem;
		padding-bottom: calc(0.5rem + env(safe-area-inset-bottom));
	}

	.controls {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-shrink: 0;
	}

	.transport-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 46px;
		height: 46px;
		padding: 0;
		background: transparent;
		color: var(--text);
		border: none;
		border-radius: 50%;
	}

	.transport-btn:disabled {
		opacity: 0.35;
	}

	.transport-btn.play {
		width: 38px;
		height: 38px;
		margin: 0;
		background: var(--text);
		color: var(--navy);
	}

	.now-playing {
		flex: 1;
		min-width: 0;
		text-align: right;
	}

	.now-playing .title {
		font-size: 0.9rem;
		font-weight: 600;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.now-playing .added {
		font-size: 0.72rem;
		color: var(--text-muted);
	}
</style>
