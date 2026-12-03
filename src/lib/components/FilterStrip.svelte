<script>
	import Icon from './Icon.svelte';
	import { library, SORT_OPTIONS } from '../library.svelte.js';
	import { shuffle } from '../utils.js';
	import { player } from '../player.svelte.js';

	let sortMenuOpen = $state(false);
	/** @type {HTMLDivElement | undefined} */
	let sortEl = $state();
	let menuPos = $state({ top: 0, left: 0 });

	function toggleSortMenu() {
		if (!sortMenuOpen && sortEl) {
			const rect = sortEl.getBoundingClientRect();
			menuPos = { top: rect.bottom + 6, left: rect.left };
		}
		sortMenuOpen = !sortMenuOpen;
	}

	/** @param {string} id */
	function chooseSort(id) {
		library.setSortOrder(id);
		sortMenuOpen = false;
	}

	function handleWindowClick(/** @type {MouseEvent} */ event) {
		if (!sortMenuOpen) return;
		if (sortEl && event.target instanceof Node && !sortEl.contains(event.target)) {
			sortMenuOpen = false;
		}
	}

	function handleWindowScroll() {
		if (sortMenuOpen) sortMenuOpen = false;
	}

	function playAll() {
		player.playQueue(library.visibleTracks, 0);
	}

	function playShuffled() {
		player.playQueue(shuffle(library.visibleTracks), 0);
	}
</script>

<svelte:window onclick={handleWindowClick} onscroll={handleWindowScroll} />

<div class="filter-strip">
	<span class="count">{library.visibleTracks.length} tracks</span>

	<div class="controls">
		<div class="sort" bind:this={sortEl}>
			<button class="sort-btn" onclick={toggleSortMenu} aria-expanded={sortMenuOpen}>
				<Icon name="icon-sort" size={18} />
				<span>Sort</span>
				<Icon name="icon-chevron-down" size={16} />
			</button>

			{#if sortMenuOpen}
				<div class="menu" style="top: {menuPos.top}px; left: {menuPos.left}px;">
					{#each SORT_OPTIONS as option (option.id)}
						<button
							class="menu-item"
							class:selected={option.id === library.sortOrder}
							onclick={() => chooseSort(option.id)}
						>
							<span>{option.label}</span>
							{#if option.id === library.sortOrder}
								<span class="tick">✓</span>
							{/if}
						</button>
					{/each}
				</div>
			{/if}
		</div>

		<button class="action-btn" onclick={playAll}>
			<Icon name="icon-play" size={16} />
			<span>Play All</span>
		</button>

		<button class="action-btn" onclick={playShuffled}>
			<Icon name="icon-shuffle" size={16} />
			<span>Shuffle</span>
		</button>
	</div>
</div>

<style>
	.filter-strip {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.6rem 0.75rem;
		overflow-x: auto;
		color: var(--text);
	}

	.count {
		font-size: 0.8rem;
		color: var(--text-muted);
		white-space: nowrap;
		flex-shrink: 0;
	}

	.controls {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		margin-left: auto;
		flex-shrink: 0;
	}

	.sort {
		position: relative;
		flex-shrink: 0;
	}

	.sort-btn,
	.action-btn {
		display: flex;
		align-items: center;
		gap: 0.3rem;
		padding: 0.35rem 0.55rem;
		background: var(--row);
		color: var(--text);
		border: none;
		border-radius: 999px;
		font-size: 0.8rem;
		white-space: nowrap;
		flex-shrink: 0;
	}

	.menu {
		position: fixed;
		min-width: 170px;
		background: var(--surface);
		color: var(--navy);
		border-radius: 10px;
		box-shadow: 0 8px 24px rgba(11, 11, 96, 0.35);
		overflow: hidden;
		z-index: 100;
	}

	.menu-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.6rem;
		width: 100%;
		padding: 0.55rem 0.8rem;
		background: transparent;
		color: var(--navy);
		border: none;
		text-align: left;
		font-size: 0.88rem;
	}

	.menu-item.selected {
		background: var(--row);
		font-weight: 600;
	}

	.tick {
		font-size: 0.85rem;
	}
</style>
