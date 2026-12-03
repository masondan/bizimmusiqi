<script>
	import Icon from './Icon.svelte';
	import { library } from '../library.svelte.js';
	import { player } from '../player.svelte.js';

	const tracks = $derived(library.visibleTracks);

	/** @param {MouseEvent} event @param {string} id */
	function handleHeartClick(event, id) {
		event.stopPropagation();
		library.toggleFavourite(id);
	}

	/** Tapping a row snapshots the currently visible list as the queue and
	 * starts playback at that row (handoff section 7). */
	/** @param {number} index */
	function handleRowClick(index) {
		player.playQueue(tracks, index);
	}
</script>

<ul class="track-list">
	{#each tracks as track, index (track.id)}
		{@const isActive = player.current?.id === track.id}
		{@const isFavourite = library.isFavourite(track.id)}
		<li>
			<button class="row" class:active={isActive} onclick={() => handleRowClick(index)}>
				<span class="thumb-wrap">
					{#if isActive}
						<span class="equaliser" aria-hidden="true">
							<span></span><span></span><span></span>
						</span>
					{:else}
						<img class="thumb" src={track.thumbnail} alt="" loading="lazy" width="48" height="48" />
					{/if}
				</span>

				<span class="info">
					<span class="title">{track.title}</span>
					<span class="artist">{track.artist}</span>
				</span>

				<span
					class="heart"
					class:is-favourite={isFavourite}
					role="button"
					tabindex="0"
					aria-label={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
					onclick={(e) => handleHeartClick(e, track.id)}
					onkeydown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
							handleHeartClick(e, track.id);
						}
					}}
				>
					<Icon name={isFavourite ? 'icon-heart-fill' : 'icon-heart-line'} size={20} />
				</span>
			</button>
		</li>
	{/each}
</ul>

{#if tracks.length === 0}
	<p class="empty">
		{#if library.selectedPlaylistId === 'favourites'}
			No favourites yet. Tap a heart to add one.
		{:else if library.searchQuery.trim()}
			No tracks match your search.
		{:else}
			No tracks in this playlist.
		{/if}
	</p>
{/if}

<style>
	.track-list {
		list-style: none;
		margin: 0;
		padding: 0.25rem 0.5rem 1.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	.row {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		width: 100%;
		padding: 0.4rem 0.5rem;
		background: var(--row);
		color: var(--text);
		border: none;
		border-radius: 10px;
		text-align: left;
	}

	.row.active {
		background: var(--navy);
	}

	.thumb-wrap {
		flex-shrink: 0;
		width: 48px;
		height: 48px;
		border-radius: 6px;
		overflow: hidden;
		background: var(--navy);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.thumb {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.equaliser {
		display: flex;
		align-items: flex-end;
		justify-content: center;
		gap: 3px;
		height: 20px;
	}

	.equaliser span {
		width: 3px;
		background: var(--text);
		border-radius: 2px;
		animation: eq 0.8s ease-in-out infinite;
	}

	.equaliser span:nth-child(1) {
		height: 40%;
		animation-delay: -0.6s;
	}

	.equaliser span:nth-child(2) {
		height: 100%;
		animation-delay: -0.3s;
	}

	.equaliser span:nth-child(3) {
		height: 60%;
		animation-delay: 0s;
	}

	@keyframes eq {
		0%,
		100% {
			transform: scaleY(0.4);
		}
		50% {
			transform: scaleY(1);
		}
	}

	.info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.title {
		font-size: 15px;
		font-weight: 600;
		color: var(--text);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.artist {
		font-size: 13px;
		color: var(--text-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.heart {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		margin: -0.4rem;
		color: var(--text-muted);
		cursor: pointer;
	}

	.heart.is-favourite {
		color: #ff5c7a;
	}

	.empty {
		text-align: center;
		color: var(--text-muted);
		padding: 2rem 1rem;
	}
</style>
