<script>
	import Icon from './Icon.svelte';
	import { library, PLAYLISTS } from '../library.svelte.js';

	let menuOpen = $state(false);
	/** @type {HTMLDivElement | undefined} */
	let selectorEl = $state();

	function toggleMenu() {
		menuOpen = !menuOpen;
	}

	/** @param {string} id */
	function choosePlaylist(id) {
		library.selectPlaylist(id);
		menuOpen = false;
	}

	function handleWindowClick(/** @type {MouseEvent} */ event) {
		if (!menuOpen) return;
		if (selectorEl && event.target instanceof Node && !selectorEl.contains(event.target)) {
			menuOpen = false;
		}
	}

	function handleKeydown(/** @type {KeyboardEvent} */ event) {
		if (event.key === 'Escape') menuOpen = false;
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleKeydown} />

<header class="header">
	<img class="logo" src="/logo.svg" alt="Bizim Musiqi" width="28" height="28" />

	<div class="right">
		<div class="selector" bind:this={selectorEl}>
			<button class="selector-btn" onclick={toggleMenu} aria-expanded={menuOpen}>
				<Icon name={library.selectedPlaylist.icon} size={18} />
				<span class="selector-label">{library.selectedPlaylist.shortLabel}</span>
				<Icon name="icon-chevron-down" size={16} />
			</button>

			{#if menuOpen}
				<div class="menu">
					{#each PLAYLISTS as playlist (playlist.id)}
						<button
							class="menu-item"
							class:selected={playlist.id === library.selectedPlaylistId}
							onclick={() => choosePlaylist(playlist.id)}
						>
							<Icon name={playlist.icon} size={18} />
							<span>{playlist.title}</span>
						</button>
					{/each}
				</div>
			{/if}
		</div>

		<button class="icon-btn" aria-label="Search" disabled>
			<Icon name="icon-search" size={20} />
		</button>
	</div>
</header>

<style>
	.header {
		position: sticky;
		top: 0;
		z-index: 30;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		height: 52px;
		padding: 0 0.75rem;
		background: var(--surface);
		color: var(--navy);
	}

	.logo {
		display: block;
		border-radius: 50%;
	}

	.right {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.selector {
		position: relative;
	}

	.selector-btn {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.4rem 0.6rem;
		background: transparent;
		color: var(--navy);
		border: 1px solid var(--navy);
		border-radius: 999px;
		font-size: 0.85rem;
		font-weight: 600;
		line-height: 1;
	}

	.selector-label {
		white-space: nowrap;
	}

	.icon-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		padding: 0;
		background: transparent;
		color: var(--navy);
		border: none;
		border-radius: 50%;
	}

	.icon-btn:disabled {
		opacity: 0.5;
	}

	.menu {
		position: absolute;
		top: calc(100% + 0.4rem);
		right: 0;
		min-width: 220px;
		background: var(--surface);
		color: var(--navy);
		border-radius: 10px;
		box-shadow: 0 8px 24px rgba(11, 11, 96, 0.35);
		overflow: hidden;
		z-index: 40;
	}

	.menu-item {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		width: 100%;
		padding: 0.6rem 0.8rem;
		background: transparent;
		color: var(--navy);
		border: none;
		text-align: left;
		font-size: 0.9rem;
	}

	.menu-item.selected {
		background: var(--row);
		font-weight: 600;
	}
</style>
